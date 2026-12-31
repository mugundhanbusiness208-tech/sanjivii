"""
person.py - semantic person matte, used by matte.py as a GUIDE only.

The keyer in matte.py separates subject from cyclorama by colour. Colour cannot
tell a white shirt cuff from a white wall, and it happily keeps the floor's
contact shadows because they are darker than the backdrop. A video matting
network knows what a person is. Its matte is never shipped: deep inside it is
subject, far outside it is not, and every edge, every curl and every colour
still comes from the keyer.

Model   Robust Video Matting, MobileNetV3, ONNX (recurrent, so feed frames in
        order). tools/models/rvm_mobilenetv3_fp32.onnx, from
        https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
        RVM is GPL-3.0. It runs only at build time; the site ships the video.
Needs   pip install onnxruntime
        On Windows with a Visual C++ runtime older than 14.40, importing
        onnxruntime crashes the interpreter (access violation);
        `pip install msvc-runtime` puts a current runtime beside python.exe.
"""

import os

import cv2
import numpy as np

MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")


class PersonGuide:
    """Stateful: carries the network's recurrent state from frame to frame."""

    def __init__(self, model, ratio=0.6):
        import onnxruntime as ort  # only presets that ask for a guide need it

        path = model if os.path.isabs(model) else os.path.join(MODELS, model)
        self.sess = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
        self.rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
        # RVM's recommended downsample for a full-body 720p frame
        self.ratio = np.array([ratio], np.float32)

    def step(self, bgr):
        """Person alpha 0..1 (float32, frame size) for the next frame."""
        src = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
        src = src.transpose(2, 0, 1)[None] / 255.0
        _fgr, pha, *self.rec = self.sess.run(None, {
            "src": src,
            "r1i": self.rec[0], "r2i": self.rec[1],
            "r3i": self.rec[2], "r4i": self.rec[3],
            "downsample_ratio": self.ratio,
        })
        return pha[0, 0]
