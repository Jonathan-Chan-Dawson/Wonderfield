import re
from pydantic import AfterValidator
from typing import Annotated
from pydantic import BaseModel, ConfigDict, StringConstraints

def plain(value: str) -> str:
    """Allow mathematical comparisons but never markup or script URLs."""
    if re.search(r"<\s*/?[a-z][^>]*>|javascript\s*:", value, re.I):
        raise ValueError("Expected plain text")
    return value


Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=600, pattern=r"^[^\x00]*$"), AfterValidator(plain)]
Key = Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9-]{0,39}$")]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
