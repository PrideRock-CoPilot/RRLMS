import importlib.util
from pathlib import Path
import sys
import tempfile
import unittest
import wave


REPO_ROOT = Path(__file__).resolve().parents[2]
GENERATE_SCRIPT_PATH = REPO_ROOT / "video-studio" / "scripts" / "generate_help_demo_audio.py"
KOKORO_PROVIDER_PATH = REPO_ROOT / "video-studio" / "scripts" / "help_demo_kokoro_provider.py"


def load_module(module_name: str, module_path: Path):
    specification = importlib.util.spec_from_file_location(module_name, module_path)
    if specification is None or specification.loader is None:
        raise RuntimeError(f"Unable to load module from {module_path}")
    module = importlib.util.module_from_spec(specification)
    sys.modules[module_name] = module
    specification.loader.exec_module(module)
    return module


generate_help_demo_audio = load_module(
    "generate_help_demo_audio_test_module",
    GENERATE_SCRIPT_PATH,
)
help_demo_kokoro_provider = load_module(
    "help_demo_kokoro_provider_test_module",
    KOKORO_PROVIDER_PATH,
)


class HelpDemoAudioScriptsTests(unittest.TestCase):
    def test_measure_audio_duration_ms_reads_wave_metadata(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            wav_path = Path(temporary_directory) / "demo.wav"
            with wav_path.open("wb") as output_handle:
                wav_file = wave.Wave_write(output_handle)
                wav_file.setnchannels(1)
                wav_file.setsampwidth(2)
                wav_file.setframerate(24000)
                wav_file.writeframes(b"\x00\x00" * 24000 * 2)
                wav_file.close()

            self.assertEqual(
                generate_help_demo_audio.measure_audio_duration_ms(wav_path),
                2000,
            )

    def test_split_text_for_synthesis_preserves_short_sentences(self) -> None:
        chunks = help_demo_kokoro_provider.split_text_for_synthesis(
            (
                "Start with the dashboard. Review what needs attention today. "
                "Open the approval lane and confirm the next deadline."
            ),
            max_chunk_characters=60,
        )

        self.assertGreaterEqual(len(chunks), 2)
        self.assertTrue(all(len(chunk) <= 60 for chunk in chunks))
        self.assertEqual(
            " ".join(chunks),
            (
                "Start with the dashboard. Review what needs attention today. "
                "Open the approval lane and confirm the next deadline."
            ),
        )


if __name__ == "__main__":
    unittest.main()
