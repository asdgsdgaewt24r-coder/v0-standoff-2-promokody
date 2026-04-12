import bcrypt from 'bcryptjs'

const password = 'admin2024'
const hash = bcrypt.hashSync(password, 10)

console.log('Password:', password)
console.log('Hash:', hash)
console.log('')
console.log('SQL to update:')
console.log(`UPDATE admin_users SET password_hash = '${hash}' WHERE username = 'admin';`)
