// ...existing code...
const VCard = require('vcard-creator').default
const fs = require('fs')
const { parse } = require('csv-parse/sync')

// CSV path from argv or default
const csvPath = process.argv[2] || './contacts.csv'

// Read and parse CSV (expects header row)
const csv = fs.readFileSync(csvPath, 'utf8')
const records = parse(csv, { columns: true, skip_empty_lines: true })

// Helper to safely access fields
const val = (row, key) => (row[key] || '').trim()

records.forEach((row, i) => {
  const myVCard = new VCard()

  myVCard.addName(
    val(row, 'lastname') || val(row, 'lastName'),
    val(row, 'firstname') || val(row, 'firstName'),
    val(row, 'additional'),
    val(row, 'prefix'),
    val(row, 'suffix')
  )

  const email = val(row, 'email')
  if (email) myVCard.addEmail(email)

  const workPhone = val(row, 'workPhone') || val(row, 'phone_work')
  if (workPhone) myVCard.addPhoneNumber(workPhone, 'WORK')

  const mobile = val(row, 'mobile') || val(row, 'phone_mobile')
  if (mobile) myVCard.addPhoneNumber(mobile, 'MOBILE')

  // Address components: po box, ext, street, city, region, postcode, country, type
  const street = val(row, 'street') || val(row, 'address1')
  const street2 = val(row, 'street2') || val(row, 'address2')
  const city = val(row, 'city')
  const region = val(row, 'region') || val(row, 'state')
  const postcode = val(row, 'postcode') || val(row, 'zip')
  const country = val(row, 'country')

  if (street || street2 || city || postcode || country) {
    myVCard.addAddress(null, null, `${street}${street2 ? ' ' + street2 : ''}`, city, region || null, postcode, country || null, 'WORK')
  }

  const twitter = val(row, 'twitter')
  if (twitter) myVCard.addSocial(twitter, 'Twitter', twitter.split('/').pop())

  const website = val(row, 'website') || val(row, 'url')
  if (website) myVCard.addURL(website)

  const birthday = val(row, 'birthday')
  if (birthday) myVCard.addBirthday(birthday)

  const cats = val(row, 'categories')
  if (cats) myVCard.addCategories(cats.split(/[;,|]/).map(s => s.trim()).filter(Boolean))

  const vcf = myVCard.toString()

  // Print to stdout and write a file per contact
  console.log(`--- vCard ${i + 1} (${val(row,'firstname') || 'unknown'}) ---`)
  console.log(vcf)

  const outName = `${(val(row, 'firstname') || 'contact')}_${(val(row, 'lastname') || 'unknown')}.vcf`.replace(/\s+/g, '_')
  fs.writeFileSync(outName, vcf, 'utf8')
})
// ...existing code...
