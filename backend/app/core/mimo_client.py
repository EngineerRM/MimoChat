import asyncio
import json
import os
import subprocess
import threading
from typing import AsyncGenerator

MIMO_EXE = os.path.join(
    os.path.expanduser("~"),
    "AppData", "Roaming", "npm", "node_modules", "@mimo-ai", "cli",
    "node_modules", "@mimo-ai", "mimocode-windows-x64", "bin", "mimo.exe"
)
MIMO_EXE = os.environ.get("MIMO_EXE_PATH", MIMO_EXE)


class MiMoClient:
    """Sends messages via `mimo run --format json` and streams responses."""

    async def chat(
        self,
        messages: list[dict],
        model: str = "mimo-auto",
        stream: bool = True,
        max_tokens: int = 4096,
        temperature: float = 0.7,
    ) -> AsyncGenerator[dict, None]:
        user_msg = ""
        for m in reversed(messages):
            if m.get("role") == "user":
                user_msg = m.get("content", "")
                break

        if not user_msg:
            yield {"error": "No user message found"}
            return

        cmd = [
            MIMO_EXE, "run",
            user_msg,
            "--format", "json",
            "--dangerously-skip-permissions",
        ]

        if model and model != "mimo-auto":
            cmd.extend(["--model", model])

        try:
            loop = asyncio.get_event_loop()
            result = await loop.run_in_executor(None, self._run_sync, cmd)
            for item in result:
                yield item
        except FileNotFoundError:
            yield {"error": f"MiMo CLI not found at {MIMO_EXE}. Install: npm i -g @mimo-ai/cli"}
        except Exception as e:
            yield {"error": str(e)}

    def _run_sync(self, cmd: list[str]) -> list[dict]:
        """Run mimo CLI synchronously and collect all events."""
        results = []
        try:
            proc = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                cwd=os.path.expanduser("~"),
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
            )

            for line in iter(proc.stdout.readline, b""):
                line_str = line.decode("utf-8", errors="ignore").strip()
                if not line_str:
                    continue

                try:
                    event = json.loads(line_str)
                except json.JSONDecodeError:
                    continue

                event_type = event.get("type", "")

                if event_type == "text":
                    text = event.get("part", {}).get("text", "")
                    if text:
                        results.append({"choices": [{"delta": {"content": text}}]})

                elif event_type == "step_finish":
                    results.append({"done": True})
                    break

                elif event_type == "error":
                    error_msg = event.get("error", "Unknown error")
                    if isinstance(error_msg, dict):
                        error_msg = error_msg.get("message", str(error_msg))
                    results.append({"error": str(error_msg)})
                    break

            proc.wait()
        except Exception as e:
            results.append({"error": str(e)})

        return results


mimo_client = MiMoClient()
