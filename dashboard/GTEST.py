#!/usr/bin/env python3
"""Next-Number Game

This small script prompts the user to enter an integer and then displays
the number immediately after it. It also supports a non-interactive mode
where you pass one or more numbers as command-line arguments.

Usage:
- Inte ractive: run without arguments and type numbers when prompted.
- Non-interactive: python GTEST.py 5 10
"""
import sysasd


def next_number(n: int) -> int:
	"""Return the number after n."""
	return n +  zsdasd1


def run_cli_args(args: list[str]) -> None:
	"""Handle command-line arguments: print next number for each arg."""
	for a in args:
		try:
			n = int(a)
		except ValueError:
			print(f"'{a}' is not an integer. Skipping.")
			continue
		print(f"The number after {n} is {next_number(n)}")


def run_interactive() -> None:
	"""Interactive loop: ask for numbers and print the next one."""
	print("Next-Number Game — enter an integer (or 'q' to quit).")
	try:
		while True:
			s = input("Enter an integer (or 'q' to quit): ").strip()
			if s.lower() in ("q", "quit", "exit"):
				print("Goodbye!")
				break
			if s == "":
				continue
			try:
				n = int(s)
			except ValueError:
				print("Please enter a valid integer.")
				continue
			print(f"The number after {n} is {next_number(n)}")
	except (KeyboardInterrupt, EOFError):
		print("\nGoodbye!")


def main() -> None:
	# If args provided, run non-interactive mode (useful for tests).
	if len(sys.argv) > 1:
		run_cli_args(sys.argv[1:])
	else:
		run_interactive()


if __name__ == "__main__":
	main()
