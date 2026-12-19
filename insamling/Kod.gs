/**
 * AiSpheria Intelligence · extern klocka för insamlingen
 *
 * Google Apps Script som varje timme startar arbetsflödet "Collect and publish"
 * i GitHub via workflow_dispatch. GitHubs egna schema hoppar ofta över körningar,
 * men manuellt startade körningar startar direkt.
 *
 * Inställningar (Projektinställningar → Skriptegenskaper):
 *   GITHUB_TOKEN  fingranulerad token: endast detta repo, Actions: Read and write
 *   GITHUB_REPO   valfri, standard Astraltrance/AiSpheria-Intelligence
 *
 * Token läggs aldrig i koden. Se INSAMLING.md i repot.
 */

const STANDARD_REPO = 'Astraltrance/AiSpheria-Intelligence';
const ARBETSFLODE = 'collect.yml';
const GREN = 'main';
const FORSOK = 3;

/** Körs av utlösaren varje timme. Kastar fel vid misslyckande så att Google skickar e-post. */
function startaInsamling() {
  const egenskaper = PropertiesService.getScriptProperties();
  const token = egenskaper.getProperty('GITHUB_TOKEN');
  const repo = egenskaper.getProperty('GITHUB_REPO') || STANDARD_REPO;
  if (!token) throw new Error('Skriptegenskapen GITHUB_TOKEN saknas. Se INSAMLING.md.');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('GITHUB_REPO har fel format: ' + repo);

  const url = 'https://api.github.com/repos/' + repo + '/actions/workflows/' + ARBETSFLODE + '/dispatches';
  const begaran = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    },
    payload: JSON.stringify({ ref: GREN }),
    muteHttpExceptions: true
  };

  let senaste = '';
  for (let forsok = 1; forsok <= FORSOK; forsok++) {
    try {
      const svar = UrlFetchApp.fetch(url, begaran);
      const kod = svar.getResponseCode();
      if (kod >= 200 && kod < 300) {
        console.log('Insamling startad (HTTP ' + kod + ', försök ' + forsok + ').');
        return;
      }
      senaste = 'HTTP ' + kod + ': ' + svar.getContentText().slice(0, 300);
      // Fel som inte går över av sig själva: avbryt direkt med tydligt besked
      if (kod === 401) throw new Error('GitHub nekade token (401). Den kan ha gått ut eller återkallats. Skapa en ny och uppdatera GITHUB_TOKEN.');
      if (kod === 403 || kod === 404) throw new Error('GitHub nekade åtkomst (' + kod + '). Kontrollera att token gäller repot ' + repo + ' och har Actions: Read and write. ' + senaste);
      if (kod === 422) throw new Error('GitHub kunde inte starta arbetsflödet (422). Kontrollera att ' + ARBETSFLODE + ' har workflow_dispatch och att grenen ' + GREN + ' finns. ' + senaste);
    } catch (fel) {
      if (/^GitHub /.test(fel.message)) throw fel;
      senaste = String(fel);
    }
    if (forsok < FORSOK) Utilities.sleep(30000 * forsok);
  }
  throw new Error('Kunde inte starta insamlingen efter ' + FORSOK + ' försök. Senaste fel: ' + senaste);
}

/** Kör en gång för hand: skapar utlösaren "varje timme" och tar bort gamla dubbletter. */
function installeraUtlosare() {
  ScriptApp.getProjectTriggers()
    .filter(u => u.getHandlerFunction() === 'startaInsamling')
    .forEach(u => ScriptApp.deleteTrigger(u));
  ScriptApp.newTrigger('startaInsamling').timeBased().everyHours(1).create();
  console.log('Utlösare skapad: startaInsamling körs varje timme.');
}

/** Kör för hand för att se om utlösaren finns. */
function visaUtlosare() {
  const lista = ScriptApp.getProjectTriggers().filter(u => u.getHandlerFunction() === 'startaInsamling');
  console.log(lista.length ? 'Utlösare finns (' + lista.length + ' st).' : 'Ingen utlösare. Kör installeraUtlosare.');
}
