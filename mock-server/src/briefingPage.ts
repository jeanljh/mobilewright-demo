// The safety briefing is a web page, so it can change without an app release.
// The app shows it in a WebView and hears about a pass through `postMessage`.

const questions = [
  {
    name: 'crew',
    question: 'How many technicians must be on site for work at height?',
    options: ['One', 'At least two'],
    answer: 'At least two',
  },
  {
    name: 'wind',
    question: 'Above which wind speed must rotor work stop?',
    options: ['12 m/s', '25 m/s'],
    answer: '12 m/s',
  },
  {
    name: 'rotor',
    question: 'What comes first before entering the hub?',
    options: ['Lock the rotor', 'Open the hatch'],
    answer: 'Lock the rotor',
  },
];

const fieldsets = questions
  .map(
    q => `<fieldset>
  <legend>${q.question}</legend>
  ${q.options.map(o => `<label><input type="radio" name="${q.name}" value="${o}"> ${o}</label>`).join('\n  ')}
</fieldset>`,
  )
  .join('\n');

const answers = JSON.stringify(Object.fromEntries(questions.map(q => [q.name, q.answer])));

export const briefingPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Safety briefing</title>
<style>
  body { font: 17px/1.45 system-ui, sans-serif; margin: 0; padding: 16px; color: #14263a; }
  h1 { font-size: 22px; margin: 0 0 8px; }
  ol { padding-left: 22px; }
  fieldset { border: 1px solid #c6d2de; border-radius: 10px; margin: 0 0 12px; padding: 8px 12px; }
  label { display: flex; align-items: center; gap: 10px; min-height: 40px; }
  input { width: 20px; height: 20px; }
  button { width: 100%; min-height: 48px; font: inherit; font-weight: 600; color: #fff;
           background: #0b6bcb; border: 0; border-radius: 10px; }
  [role=status] { font-weight: 600; min-height: 24px; }
</style>
</head>
<body>
<h1>Safety briefing</h1>
<ol>
  <li>Never work at height alone: at least two technicians on site.</li>
  <li>Stop rotor work when the wind is above 12 m/s.</li>
  <li>Lock the rotor before entering the hub.</li>
</ol>
<form>
${fieldsets}
<button type="submit">Check answers</button>
<p role="status"></p>
</form>
<script>
  const answers = ${answers};
  const status = document.querySelector('[role=status]');
  document.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const given = new FormData(event.target);
    const passed = Object.entries(answers).every(([name, answer]) => given.get(name) === answer);
    status.textContent = passed
      ? 'Briefing passed'
      : 'Not quite. Read the rules again and retry.';
    if (passed && window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'briefing-passed' }));
    }
  });
</script>
</body>
</html>`;
