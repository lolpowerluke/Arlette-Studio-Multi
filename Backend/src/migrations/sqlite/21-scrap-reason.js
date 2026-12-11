// Why a buggy was proposed for scrapping, shown to the admin who decides
export function up(db) {
  db.exec('ALTER TABLE buggies ADD COLUMN scrap_reason TEXT');
}
