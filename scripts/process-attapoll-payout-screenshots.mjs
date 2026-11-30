import sharp from 'sharp';
import {access, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

// Source captures for the 2026-11-30 AttaPoll payout proof.
// They were taken on the test Android phone and exported from Downloads.
// Set ATTAPOLL_SOURCE to the folder that contains the four screenshots.
const source = process.env.ATTAPOLL_SOURCE || '/home/josivaldof/Downloads';
const output = new URL('../src/assets/screenshots/', import.meta.url);
await mkdir(output, {recursive: true});

const captures = [
  {
    key: 'attapoll-paypal',
    file: 'Screenshot_2026-11-30-12-29-21-764_com.miui.gallery.jpg',
    crop: {left: 0, top: 950, width: 1220, height: 920},
    note: 'PayPal receipt: ATTAPOLL LTD sent US$3.32. The email header and the account holder name are cropped out.'
  },
  {
    key: 'attapoll-carteira-332',
    file: 'Screenshot_2026-11-30-12-30-02-839_com.miui.gallery.jpg',
    crop: {left: 0, top: 100, width: 1220, height: 2380},
    note: 'Wallet: US$3.32, Retirada button, November activity with +US$0.83 referrals.'
  },
  {
    key: 'attapoll-jogos-332',
    file: 'Screenshot_2026-11-30-12-30-15-103_com.miui.gallery.jpg',
    crop: {left: 0, top: 100, width: 1220, height: 2300},
    note: 'Games tab: advertised milestone totals for Candy Crush, Wordscapes, Coin Master and Solitaire.'
  },
  {
    key: 'attapoll-metodos-332',
    file: 'Screenshot_2026-11-30-12-30-23-985_com.miui.gallery.jpg',
    crop: {left: 0, top: 120, width: 1220, height: 1950},
    note: 'Payment methods: PayPal, Revolut and Brazilian gift cards. Gallery toolbar cropped out.'
  }
];

for (const capture of captures) {
  const input = `${source}/${capture.file}`;
  const exists = await access(input).then(() => true, () => false);
  if (!exists) {
    console.warn(`skip ${capture.key}: ${input} not found`);
    continue;
  }
  for (const locale of ['en', 'es', 'pt']) {
    const destination = new URL(`${locale}-${capture.key}.webp`, output);
    await sharp(input)
      .extract(capture.crop)
      .resize({width: 640, withoutEnlargement: true})
      .webp({quality: 84})
      .toFile(fileURLToPath(destination));
  }
  console.log(`processed ${capture.key}`);
}