# roomboard

A small web page that shows which meeting rooms are free.

## Installation

In order to be able to proceed with the installation of the application, it is necessary that the user should first of all make sure that a version of Python which is equal to or greater than 3.11 is present on the machine, after which it is then possible to proceed to the creation of a virtual environment by means of the command `python3 -m venv .venv`, following which the dependencies can be installed through the utilisation of `.venv/bin/pip install -r requirements.txt`, and finally, once all of the preceding steps have been carried out, the application may be launched via `.venv/bin/python -m roomboard`, at which point it will be made available on port 8080.

## Configuration

Rooms are listed in `rooms.toml`, one table per room.

## Licence

MIT.
