#!/usr/bin/env python3
"""Static validation for the public, synthetic-data Qwen Research notebook."""
import ast
import json
from pathlib import Path

NOTEBOOK = Path("notebooks/KOMAROVA_CORE_Qwen_Research.ipynb")
MODEL_ID = "Qwen/Qwen2.5-1.5B-Instruct"


def fail(message: str) -> None:
    raise SystemExit(f"QWEN NOTEBOOK CHECK FAILED: {message}")


def main() -> None:
    if not NOTEBOOK.is_file():
        fail(f"not found: {NOTEBOOK}")
    try:
        notebook = json.loads(NOTEBOOK.read_text(encoding="utf-8"))
    except Exception as exc:
        fail(f"invalid notebook JSON: {exc}")

    cells = notebook.get("cells")
    if not isinstance(cells, list) or len(cells) < 5:
        fail("expected at least five ordered cells")

    sources = []
    for index, cell in enumerate(cells):
        if cell.get("cell_type") not in {"markdown", "code"}:
            fail(f"unsupported cell type at index {index}")
        source = "".join(cell.get("source", []))
        sources.append(source)
        if cell.get("cell_type") == "code":
            python_source = "\n".join(
                line for line in source.splitlines()
                if not line.lstrip().startswith(("%", "!"))
            )
            try:
                ast.parse(python_source, filename=f"notebook-cell-{index}")
            except SyntaxError as exc:
                fail(f"Python syntax error in cell {index}: {exc}")

    all_source = "\n".join(sources)
    required = [
        MODEL_ID,
        "AutoTokenizer.from_pretrained",
        "AutoModelForCausalLM.from_pretrained",
        "INFERENCE_COMPLETED",
        "GENERATED_TOKEN_COUNT",
        "torch.cuda.is_available()",
        "device_map='auto'",
        "OUTCOME: INFERENCE_VERIFIED_IN_THIS_SESSION",
        "OUTCOME: NOT_VERIFIED",
    ]
    for marker in required:
        if marker not in all_source:
            fail(f"required implementation marker missing: {marker}")

    forbidden = ["INSTALL_MLC", "mlc_llm", "google.colab.drive.mount", "drive.mount("]
    for marker in forbidden:
        if marker in all_source:
            fail(f"forbidden legacy/private-data dependency found: {marker}")

    if "fictional note" not in all_source or "imaginary town" not in all_source:
        fail("synthetic test prompt is missing")

    print("QWEN NOTEBOOK: VALID")
    print(f"CELLS: {len(cells)}")
    print(f"MODEL: {MODEL_ID}")
    print("PYTHON CELL SYNTAX: VALID")
    print("LEGACY MLC PATH: ABSENT")
    print("GOOGLE DRIVE MOUNT: ABSENT")
    print("INFERENCE RESULT GUARD: PRESENT")
    print("NOTE: static validation only; model inference requires a live runtime")


if __name__ == "__main__":
    main()
