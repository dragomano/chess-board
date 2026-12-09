import en from '../locales/en.json';
import ru from '../locales/ru.json';
import sl from '../locales/sl.json';
import tr from '../locales/tr.json';
import it from '../locales/it.json';
import el from '../locales/el.json';
import ar from '../locales/ar.json';
import cs from '../locales/cs.json';
import da from '../locales/da.json';
import de from '../locales/de.json';
import es419 from '../locales/es-419.json';
import fr from '../locales/fr.json';
import nb from '../locales/nb.json';
import nl from '../locales/nl.json';
import pl from '../locales/pl.json';
import pt from '../locales/pt.json';
import sv from '../locales/sv.json';
import uk from '../locales/uk.json';
import es from '../locales/es.json';

const localeMap: Record<string, Record<string, string>> = {
  en, ru, sl, tr, it, el, ar, cs, da, de, 'es-419': es419, fr, nb, nl, pl, pt, sv, uk, es,
};
const fallbackMessages: Record<string, string> = en;

export function getMessage(locale: string, key: string): string {
  const messages = localeMap[locale] ?? localeMap[locale.split('-')[0]];
  return messages?.[key] ?? fallbackMessages[key] ?? key;
}
