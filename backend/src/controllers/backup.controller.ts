const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const BACKUP_DIR = path.join(__dirname, "..", "backups");

// Buat backup file .sql
function backupDatabase(req: any, res: any) {
  const filename = `backup-${new Date().toISOString().slice(0, 10)}.sql`;
  const filepath = path.join(BACKUP_DIR, filename);

  const cmd = `mysqldump -u${process.env.DB_USER} -p${process.env.DB_PASS} ${process.env.DB_NAME} > ${filepath}`;

  exec(cmd, (err: any) => {
    if (err) {
      console.error("[backup] error:", err);
      return res
        .status(500)
        .json({ message: "Gagal backup", error: err.message });
    }
    res.json({ message: "Backup berhasil", filename });
  });
}

// Restore dari file .sql
function restoreDatabase(req: any, res: any) {
  const { filename } = req.body;
  const filepath = path.join(BACKUP_DIR, filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ message: "File tidak ditemukan" });
  }

  const cmd = `MYSQL_PWD=${process.env.DB_PASS} mysqldump -u${process.env.DB_USER} ${process.env.DB_NAME} > ${filepath}`;
  exec(cmd, (err: any) => {
    if (err) {
      console.error("[restore] error:", err);
      return res
        .status(500)
        .json({ message: "Gagal restore", error: err.message });
    }
    res.json({ message: "Restore berhasil", filename });
  });
}

// Ambil daftar file backup
function listBackups(req: any, res: any) {
  fs.readdir(BACKUP_DIR, (err: any, files: any[]) => {
    if (err) {
      return res.status(500).json({ message: "Gagal ambil daftar backup" });
    }

    const list = files
      .filter((f: any) => f.endsWith(".sql"))
      .map((f: any) => {
        const stats = fs.statSync(path.join(BACKUP_DIR, f));
        return {
          filename: f,
          size_kb: Math.round(stats.size / 1024),
          created_at: stats.birthtime,
        };
      });

    res.json(list);
  });
}

// Unduh file backup
function downloadBackup(req: any, res: any) {
  const { filename } = req.params;
  const filepath = path.join(BACKUP_DIR, filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ message: "File tidak ditemukan" });
  }

  res.download(filepath);
}

// Hapus file backup
function deleteBackup(req: any, res: any) {
  const { filename } = req.params;
  const filepath = path.join(BACKUP_DIR, filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ message: "File tidak ditemukan" });
  }

  fs.unlinkSync(filepath);
  res.json({ message: "File backup dihapus", filename });
}

module.exports = {
  backupDatabase,
  restoreDatabase,
  listBackups,
  downloadBackup,
  deleteBackup,
};
