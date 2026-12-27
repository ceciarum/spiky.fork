# Public website languages

The ES / EN switch in the header controls the public pages. The default is Spanish.
The browser remembers the choice. The admin page and its previews keep the original editor text.

## Writing a bilingual announcement

Enter Spanish first, then two vertical bars, then English in the same field.
This works for the title, description, category and location. For example:

| Field | Example |
| --- | --- |
| Título | `Taller de diseño \|\| Design workshop` |
| Descripción | `Trae tu computadora. \|\| Bring your laptop.` |
| Lugar y hora | `Salón 101 · 5:30 p. m. \|\| Room 101 · 5:30 PM` |

The separator is visible in the admin form. Visitors see only the selected version.
Both versions together must fit the field limit. Use one date, link and pin setting.
Single-language text remains visible in either language when there is no matching translation.
The site does not send announcements to a translation service.

## Board records

Existing role and degree names have built-in translations. Use the same two-bar format
for new terms if needed. Put the Spanish role first, starting with “Representante” for
department representatives. Keep names and photo paths as single values.

## Website copy

Edit both dictionaries in `src/i18n/messages.js` for headings, page copy and controls.
Role, degree and category translations live in `src/i18n/content.js`. Run `npm test` and
`npm run build` before deploying changes to these files.
