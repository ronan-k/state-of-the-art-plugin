def statement_line(member):
    return "{name}: {points} pts".format(
        name=member["name"], points=member["points_12m"]
    )
