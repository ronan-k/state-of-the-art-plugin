import csv
import io


def members_to_rows(members):
    return [[m["name"], m["points_12m"]] for m in members]
