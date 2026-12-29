# Review comments on fix/csv-export-quotes (from Jonas, copied out of the PR)

**1. exporter/export.py, line 9**
A double quote inside a field isn't handled. `He said "hi"` comes out as is,
and with a comma in the same field the line is broken CSV. The importer doc
says a quote inside a field must be doubled and the field wrapped.

**2. exporter/export.py, line 18**
`rows[0]` blows up with an IndexError when the export has no customers
(it happens, e.g. on the first night of a new region). Needs a guard.

**3. exporter/export.py, line 29**
Why latin-1?? Everything else we have is utf-8, this looks like a mistake
to me. Please switch it to utf-8.

**4. exporter/export.py, line 22**
A customer without an email ends up with the literal text `None` in the
file. Should be an empty field.
