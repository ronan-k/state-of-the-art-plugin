"""Prints a small sample export: python3 -m importer.sample > data/sample.csv"""
ROWS = [
    ("2026-12-01", "-12,50", "CARTE 30/11 MONOP", "R1001"),
    ("2026-12-01", "-12,50", "CARTE 30/11 MONOP", "R1001"),
    ("2026-12-02", "1 250,00", "VIR SALAIRE", "R1002"),
    ("2026-12-03", "-40,00", "RETRAIT DAB", ""),
    ("2026-12-03", "-40,00", "RETRAIT DAB", ""),
    ("2026-12-04", "-7,90", "CARTE 03/12 BOULANGERIE", "R1003"),
    ("2026-12-05", "-59,00", "PRLV ENERGIE", "R1004"),
    ("2026-12-08", "-23,10", "CARTE 07/12 LIBRAIRIE", "R1005"),
    ("2026-12-09", "-3,20", "FRAIS TENUE DE COMPTE", ""),
    ("2026-12-10", "-18,00", "CARTE 09/12 CINEMA", "R1006"),
]

if __name__ == "__main__":
    print("date,amount,label,ref")
    for date, amount, label, ref in ROWS:
        print(f'{date},"{amount}",{label},{ref}')
