import { useParams } from 'react-router-dom';

const pages = {
  settings: ['Settings', ['The app uses the black theme.']],
  terms: ['Terms and conditions', ['Draft summary, awaiting legal review.', 'You must be 18 or older, with one account per person.', 'AVEN keeps 10% of entries. Everyone who completes shares the other 90% equally.', 'If nobody completes, entries are refunded minus 10%.', 'Edited, reused or someone else’s evidence disqualifies you.']],
  help: ['Help and support', ['Support contact details will be added before launch.']],
};

export default function Info() {
  const [title, text] = pages[useParams().page] ?? pages.help;
  return (
    <>
      <h1 className="hi">{title}</h1>
      <div className="c">{text.map((t) => <p key={t}>{t}</p>)}</div>
    </>
  );
}
