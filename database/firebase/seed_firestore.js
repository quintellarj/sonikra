/**
 * =============================================================================
 * RESONARE - ECOSSISTEMA DIGITAL DE MUSICOTERAPIA ADAPTATIVA
 * SCRIPT DE IMPORTAÇÃO AUTOMÁTICA DE DADOS PARA FIREBASE FIRESTORE
 * =============================================================================
 *
 * Como executar:
 * 1. Com Firebase Admin SDK (Produção):
 *    export GOOGLE_APPLICATION_CREDENTIALS="caminho/para/serviceAccountKey.json"
 *    node database/firebase/seed_firestore.js
 *
 * 2. Com o Emulador Local do Firebase Firestore:
 *    export FIRESTORE_EMULATOR_HOST="localhost:8080"
 *    node database/firebase/seed_firestore.js
 */

const fs = require('fs');
const path = require('path');

async function runSeed() {
  console.log('------------------------------------------------------------');
  console.log('RESONARE: Iniciando Povoamento do Banco de Dados Firestore');
  console.log('------------------------------------------------------------');

  const seedFilePath = path.join(__dirname, 'firestore_seed_data.json');
  if (!fs.existsSync(seedFilePath)) {
    console.error('Erro: Arquivo firestore_seed_data.json não encontrado.');
    process.exit(1);
  }

  const seedData = JSON.parse(fs.readFileSync(seedFilePath, 'utf8'));

  // Tenta carregar o SDK do Firebase Admin se disponível
  let admin;
  try {
    admin = require('firebase-admin');
  } catch (err) {
    console.log('Nota: Módulo "firebase-admin" não instalado globalmente.');
    console.log('Exibindo resumo estruturado das coleções para inserção manual ou via CLI:');
    printSummary(seedData);
    console.log('\nPara executar a inserção automática diretamente no seu projeto Firebase:');
    console.log('1. Execute: npm install firebase-admin');
    console.log('2. Configure a variável de credencial de serviço:');
    console.log('   export GOOGLE_APPLICATION_CREDENTIALS="./serviceAccountKey.json"');
    console.log('3. Execute novamente: node database/firebase/seed_firestore.js\n');
    return;
  }

  // Inicializa o App do Firebase
  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || 'resonare-neuroacustica',
    });
  }

  const db = admin.firestore();

  for (const [collectionName, documents] of Object.entries(seedData)) {
    console.log(`\nInserindo documentos na coleção: [${collectionName}]...`);
    const batch = db.batch();
    let count = 0;

    for (const [docId, docData] of Object.entries(documents)) {
      const docRef = db.collection(collectionName).doc(docId);
      batch.set(docRef, {
        ...docData,
        _importado_em: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      count++;
    }

    await batch.commit();
    console.log(`✓ ${count} documentos importados com sucesso em [${collectionName}].`);
  }

  console.log('\n------------------------------------------------------------');
  console.log('✓ Povoamento do Firebase Firestore concluído com sucesso!');
  console.log('------------------------------------------------------------');
}

function printSummary(seedData) {
  console.log('\nResumo dos Documentos Prontos para Inserção:');
  for (const [collectionName, documents] of Object.entries(seedData)) {
    const keys = Object.keys(documents);
    console.log(`- Coleção [${collectionName}]: ${keys.length} documentos (${keys.slice(0, 3).join(', ')}${keys.length > 3 ? '...' : ''})`);
  }
}

runSeed().catch((error) => {
  console.error('Falha durante a importação para o Firestore:', error);
  process.exit(1);
});
