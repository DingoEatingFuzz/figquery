// Link to figma file (publically read-only)
// https://www.figma.com/design/KIbWtpnmSHgOvwcPwk9vnD/FigQuerySpec?m=auto&t=J3U04rj4eXEiCbmT-6
const TOKEN = process.env.FIGMA_API_TOKEN ?? '';
const FILE_KEY = 'KIbWtpnmSHgOvwcPwk9vnD';
const headers = {
  'X-Figma-Token': TOKEN,
};

try {
  console.log('Fetching file...');
  let file = await fetch(`https://api.figma.com/v1/files/${FILE_KEY}`, { headers });
  let json = await file.json();
  Bun.write('./tests/mocks/file.json', JSON.stringify(json, null, 2));
  console.info('Done!');
} catch (err) {
  console.error('Could not fetch Figma file', err);
}

try {
  console.log('Fetching image fills...');
  let imageFills = await fetch(`https://api.figma.com/v1/files/${FILE_KEY}/images`, { headers });
  let json = await imageFills.json();
  Bun.write('./tests/mocks/image-fills.json', JSON.stringify(json, null, 2));
  console.info('Done!');
} catch (err) {
  console.error('Could not fetch Figma file', err);
}
