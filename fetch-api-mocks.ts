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
  Bun.write('./tests/mocks/file.json', file);
  console.info('Done!');
} catch (err) {
  console.error('Could not fetch Figma file', err);
}

try {
  console.log('Fetching image fills...');
  let imageFills = await fetch(`https://api.figma.com/v1/files/${FILE_KEY}/images`, { headers });
  Bun.write('./tests/mocks/image-fills.json', imageFills);
  console.info('Done!');
} catch (err) {
  console.error('Could not fetch Figma file', err);
}
