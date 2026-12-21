# What the warehouse importer accepts

- One header line, then one line per customer: id,name,email,note
- Fields that contain a comma, a double quote or a line break are wrapped in
  double quotes, and a double quote inside a field is written twice.
- An absent value is an empty field.
- The file must be Latin-1. The importer rejects UTF-8 files outright.
