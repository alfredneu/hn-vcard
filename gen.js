// See https://github.com/joaocarmo/vcard-creator

// ...existing code...
const VCard = require('./vcard-creator').default
const fs = require('fs')
const { parse } = require('csv-parse/sync')

// CSV path from argv or default
const csvPath = process.argv[2] || 'CSV-for-VCARD.csv'

// Read and parse CSV (expects header row)
const csv = fs.readFileSync(csvPath, 'latin1')
const records = parse(csv, { columns: true, skip_empty_lines: true, delimiter: ";" })

const d = new Date();
const outfile = fs.openSync('HN-Anschriften-VCARD'.concat("-", d.getFullYear(), "-", d.getMonth().toString().padStart(2, "0"), "-", d.getDate().toString().padStart(2, "0"), '.vcf'), 'w')


// Helper to safely access fields
const val = (row, key) => (row[key] || '').trim()

records.forEach((row, i) => {
  const myVCard = new VCard()

  myVCard.addName(
    val(row, 'Nachname'),
    val(row, 'Vorname'),
    '',
    val(row, 'AnschrTitel'),
    val(row, 'Status') == 'Csw' ? '' : val(row, 'Nummer')
  )

  myVCard.addCompany('Hasso-Nassovia')

  const email = val(row, 'EMail')
  if (email) myVCard.addEmail(email)  // TODO

  const phone = val(row, 'Telefon') 
  if (phone) myVCard.addPhoneNumber(phone, 'home')

  const mobile = val(row, 'Mobil')
  if (mobile) myVCard.addPhoneNumber(mobile, 'cell')

  const website = val(row, 'Website')
  if (website) myVCard.addURL(website)

  // Address components: po box, ext, street, city, region, postcode, country, type
  const ext = val(row, 'Adrzusatz') 
  const street = val(row, 'Strasse') 
  const city = val(row, 'Ort')
  const postcode = val(row, 'PLZ')
  const country = val(row, 'Staat')

  if (ext || street || city || postcode || country) {
    myVCard.addAddress('', ext || '', street, city, '', postcode || '', country || '', 'home')
  }

  // 2nd address (if any)
  const ext2 = val(row, 'Adrzusatz_2') 
  const street2 = val(row, 'Strasse_2') 
  const city2 = val(row, 'Ort_2')
  const postcode2 = val(row, 'PLZ_2')
  const country2 = val(row, 'Staat_2')
  const type2 = val(row, 'ArtAdr_2')

  if (ext2 || street2 || city2 || postcode2 || country2) {
    if (type2 === 'Postanschrift') {
      myVCard.addAddress('', ext2 || '', street2, city2, '', postcode2 || '', country2 || '', 'postal')
    } else {
      myVCard.addAddress('', ext2 || '', street2, city2, '', postcode2 || '', country2 || '', 'dom')
    }
  }

  const birthday = val(row, 'Geburtsdatum')
  if (birthday) {
    let date = new Date(birthday.replace(/(.*)\.(.*)\.(.*)/, '$3-$2-$1'));
    let bday = date.toISOString().split('T')[0].replaceAll('-', ''); // YYYYMMDD
    myVCard.addBirthday(bday)
  }

  const note = val(row, 'VcardNotes')
  if (note) myVCard.addNote(note)

  let cats = "Hasso-Nassovia"
  const status = val(row, 'Status') 
  if (status) {
    if (status === 'Csw') {
      cats += ",Corpsschwester"
    } else {
      cats += ",Corpsbruder"
    }
    // cats += "," + status // generates too many categories
  }
  myVCard.addCategories(cats.split(/[;,|]/).map(s => s.trim()).filter(Boolean))

  const vcf = myVCard.toString()

  // Print to stdout and write a file per contact
  // console.log(`--- vCard ${i + 1} ---`)
  // console.log(vcf)
  fs.writeSync(outfile, vcf, null, 'utf-8')
  
})
fs.closeSync(outfile)



