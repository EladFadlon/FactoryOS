"""Root pytest configuration.

pytest exits with code 5 when it collects no tests, which would fail CI while
the test folders are still empty. Treat "no tests collected" as success.
"""

import pytest


def pytest_sessionfinish(session: pytest.Session, exitstatus: int) -> None:
    if exitstatus == pytest.ExitCode.NO_TESTS_COLLECTED:
        session.exitstatus = pytest.ExitCode.OK
