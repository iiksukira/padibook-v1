const bcrypt = require("bcrypt");
const db = require("../config/db").db;

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.error(
      "Usage: ts-node src/scripts/registerUser.ts <username> <password> <role>"
    );
    process.exit(1);
  }

  const [username, password, role] = args;

  try {
    const hash = await bcrypt.hash(password, 10);

    const [existing]: any = await db.query(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );

    if (existing && existing.length) {
      console.log("User exists - updating password and role for:", username);
      await db.query(
        "UPDATE users SET password = ?, role = ? WHERE username = ?",
        [hash, role, username]
      );
      console.log("Updated user:", username);
    } else {
      await db.query(
        "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
        [username, hash, role]
      );
      console.log("Inserted user:", username);
    }

    // end process
    process.exit(0);
  } catch (err) {
    console.error("Error creating/updating user:", err);
    process.exit(1);
  }
}

main();
