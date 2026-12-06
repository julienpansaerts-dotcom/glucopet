#!/usr/bin/env node
/**
 * Configuration Apple, à lancer une seule fois depuis GitHub Actions
 * (workflow « Configuration Apple »). Utilise l'API App Store Connect pour :
 *   1. enregistrer l'identifiant de l'appli (bundle ID) s'il n'existe pas ;
 *   2. y activer la capacité HealthKit ;
 *   3. (si demandé) créer un certificat de distribution « Apple Distribution ».
 *
 * Variables d'environnement :
 *   ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8  clé API App Store Connect (rôle Admin)
 *   IOS_BUNDLE_ID                          ex. com.monnom.glucopet
 *   CREATE_CERT=1                          créer un certificat
 *   OUT_DIR                                où écrire key.pem / cert.pem / cert-id.txt
 *
 * Aucun secret n'est jamais affiché dans les logs.
 */
import { createSign, generateKeyPairSync } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://api.appstoreconnect.apple.com/v1';

function required(name) {
  const v = process.env[name];
  if (!v || !v.trim()) {
    console.error(`❌ Variable manquante : ${name}. Ajoute-la dans les secrets/variables du dépôt GitHub.`);
    process.exit(1);
  }
  return v.trim();
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

/** Jeton JWT ES256 valable 15 min, comme l'exige l'API App Store Connect. */
export function makeToken(keyId, issuerId, p8, nowSec = Math.floor(Date.now() / 1000)) {
  const header = b64url(JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ iss: issuerId, iat: nowSec, exp: nowSec + 15 * 60, aud: 'appstoreconnect-v1' }));
  const signer = createSign('SHA256');
  signer.update(`${header}.${payload}`);
  const sig = signer.sign({ key: p8, dsaEncoding: 'ieee-p1363' });
  return `${header}.${payload}.${b64url(sig)}`;
}

/** Normalise une clé .p8 collée dans un secret (retours à la ligne perdus, espaces…). */
export function normalizeP8(raw) {
  const body = raw
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\s+/g, '');
  const lines = body.match(/.{1,64}/g) ?? [];
  return `-----BEGIN PRIVATE KEY-----\n${lines.join('\n')}\n-----END PRIVATE KEY-----\n`;
}

async function main() {
  const keyId = required('ASC_KEY_ID');
  const issuerId = required('ASC_ISSUER_ID');
  const p8 = normalizeP8(required('ASC_KEY_P8'));
  const bundleId = required('IOS_BUNDLE_ID');
  const token = makeToken(keyId, issuerId, p8);

  async function api(method, path, body) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    if (!res.ok) {
      const detail = (json.errors ?? []).map((e) => `${e.title} — ${e.detail}`).join('\n') || text;
      throw new Error(`${method} ${path} → HTTP ${res.status}\n${detail}`);
    }
    return json;
  }

  // 1. Bundle ID
  const found = await api('GET', `/bundleIds?filter[identifier]=${encodeURIComponent(bundleId)}&limit=200`);
  let bundle = found.data.find((b) => b.attributes.identifier === bundleId);
  if (bundle) {
    console.log(`✅ Identifiant ${bundleId} déjà enregistré.`);
  } else {
    bundle = (
      await api('POST', '/bundleIds', {
        data: { type: 'bundleIds', attributes: { identifier: bundleId, name: 'GlucoPet', platform: 'IOS' } },
      })
    ).data;
    console.log(`✅ Identifiant ${bundleId} enregistré.`);
  }

  // 2. Capacité HealthKit
  const caps = await api('GET', `/bundleIds/${bundle.id}/bundleIdCapabilities`);
  if (caps.data.some((c) => c.attributes.capabilityType === 'HEALTHKIT')) {
    console.log('✅ HealthKit déjà activé.');
  } else {
    await api('POST', '/bundleIdCapabilities', {
      data: {
        type: 'bundleIdCapabilities',
        attributes: { capabilityType: 'HEALTHKIT' },
        relationships: { bundleId: { data: { type: 'bundleIds', id: bundle.id } } },
      },
    });
    console.log('✅ HealthKit activé.');
  }

  // 3. Certificat de distribution
  if (process.env.CREATE_CERT !== '1') {
    console.log('ℹ️  Certificat existant conservé (aucun nouveau certificat créé).');
    return;
  }
  const outDir = required('OUT_DIR');
  mkdirSync(outDir, { recursive: true });
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const keyPath = join(outDir, 'key.pem');
  writeFileSync(keyPath, privateKey.export({ type: 'pkcs1', format: 'pem' }), { mode: 0o600 });
  const csr = execFileSync('openssl', ['req', '-new', '-key', keyPath, '-subj', '/CN=GlucoPet CI/C=FR'], {
    encoding: 'utf8',
  });
  const cert = (
    await api('POST', '/certificates', {
      data: { type: 'certificates', attributes: { certificateType: 'DISTRIBUTION', csrContent: csr } },
    })
  ).data;
  const der = Buffer.from(cert.attributes.certificateContent, 'base64');
  const pem = `-----BEGIN CERTIFICATE-----\n${der.toString('base64').match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n`;
  writeFileSync(join(outDir, 'cert.pem'), pem);
  writeFileSync(join(outDir, 'cert-id.txt'), cert.id);
  console.log(`✅ Certificat « ${cert.attributes.name} » créé (expire le ${cert.attributes.expirationDate}).`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(`❌ ${e.message}`);
    if (/maximum|limit/i.test(e.message)) {
      console.error(
        'Tu as atteint la limite de certificats de distribution. Révoque-en un sur developer.apple.com > Certificates, puis relance.',
      );
    }
    process.exit(1);
  });
}
