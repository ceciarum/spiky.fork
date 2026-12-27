# Edit the board roster

These CSV instructions apply before migration. After switching to Firestore, use the [admin dashboard](admin.md) and the ordering field.

Home shows the first five named members in `public/data/directive-board.csv`. About shows all named members in CSV order, followed by roles without names marked “Por confirmar”. Fill in a name to move that role into the directory.

| Column | Card content |
| --- | --- |
| `position` | Position above the portrait |
| `name` | Member's name, or blank for a pending role |
| `degree` | Degree or academic program (optional) |
| `photo` | Photo path or HTTPS URL (optional) |

Keep the four headers. Add, remove, or reorder rows to change the cards. Save as **CSV UTF-8 (comma delimited)** when using Excel. Put fields containing commas, quotation marks, or line breaks in double quotes; double any quotation mark inside a quoted field.

You can omit empty fields at the end of a row. Keep commas for any empty fields between values.

```csv
position,name,degree,photo
Presidencia,Nombre Apellido,"Bachillerato en Ingeniería Civil, quinto año",images/board/presidencia.jpg
Consejero Estudiantil,
Auditora,Nombre Apellido
```

For local photos, create `public/images/board/` and place the images there. Write `images/board/filename.jpg` in the CSV (without `public/` or a leading slash). Relative photo paths respect the site's deployment base path. Blank or broken photos show a neutral silhouette.

Refresh the home page after saving the CSV. With static hosting, deploy the updated CSV and photos before refreshing the live site; editing your local file alone does not update a published website. Only put information intended for public display in this file.

`boardMembers.vue` loads the CSV and handles loading, empty, and error states. `boardMemberCard.vue` owns the card design. You can restyle the cards without changing the data. To use another CSV, pass its URL to `<BoardMembers csv-url="/data/another-board.csv" />`.

Validation: `node --test src/utils/boardMembers.test.js` and `npm run build`.
