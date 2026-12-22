def invoice_number(year, sequence):
    return f"{year}-{sequence:05d}"


def due_date_label(days):
    return "due on receipt" if days == 0 else f"due in {days} days"


def footer(company, vat_number):
    return f"{company} - VAT {vat_number}"
