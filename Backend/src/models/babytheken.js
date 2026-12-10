import db from '../config/db.js';

const serialize = (row) => row && ({ id: row.id, name: row.name, email: row.email, address: row.address });

export async function listBabytheken() {
  return (await db.all('SELECT * FROM babytheken ORDER BY name')).map(serialize);
}

export async function findBabytheek(id) {
  return serialize(await db.get('SELECT * FROM babytheken WHERE id = ?', id));
}

export async function createBabytheek({ name, email, address }) {
  const { id } = await db.run('INSERT INTO babytheken (name, email, address) VALUES (?, ?, ?)', name, email, address);
  return findBabytheek(id);
}

export async function updateBabytheek(id, { name, email, address }) {
  await db.run('UPDATE babytheken SET name = ?, email = ?, address = ? WHERE id = ?', name, email, address, id);
  return findBabytheek(id);
}

// Volunteers and orders keep existing: their link is set to NULL by the foreign key
export function deleteBabytheek(id) {
  return db.run('DELETE FROM babytheken WHERE id = ?', id);
}
