import os
import torch
import numpy as np
from PIL import Image
from torch.utils.data import Dataset, DataLoader
from torchvision.models.segmentation import lraspp_mobilenet_v3_large
from torchvision import transforms
import torch.nn as nn

# ================= CONFIG =================
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

DATASET_PATH = r"D:/FullStack/backend/python/Building/datasets/land cover classification dataset/train"
MODEL_SAVE = r"D:/FullStack/backend/python/Building/models/land_model.pth"

IMG_SIZE = 128
BATCH_SIZE = 4
EPOCHS = 5

print("Using Device:", DEVICE)

# ================= DATASET =================
class LandDataset(Dataset):
    def __init__(self, root):
        self.root = root
        self.samples = []

        for file in os.listdir(root):
            if file.endswith("_sat.jpg"):
                mask_file = file.replace("_sat.jpg", "_mask.png")

                if os.path.exists(os.path.join(root, mask_file)):
                    self.samples.append((file, mask_file))

        print(f"Loaded {len(self.samples)} training samples")

        self.img_transform = transforms.Compose([
            transforms.Resize((IMG_SIZE, IMG_SIZE)),
            transforms.ToTensor()
        ])

        self.mask_resize = transforms.Resize(
            (IMG_SIZE, IMG_SIZE),
            interpolation=Image.NEAREST
        )

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        sat_file, mask_file = self.samples[idx]

        img = Image.open(
            os.path.join(self.root, sat_file)
        ).convert("RGB")

        mask = Image.open(
            os.path.join(self.root, mask_file)
        ).convert("L")

        img = self.img_transform(img)

        mask = self.mask_resize(mask)
        mask = np.array(mask)

        mask = (mask > 127).astype(np.int64)
        mask = torch.from_numpy(mask)

        return img, mask


# ================= LOAD DATA =================
dataset = LandDataset(DATASET_PATH)

loader = DataLoader(
    dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    drop_last=True,
    num_workers=0
)

# ================= MODEL =================
model = lraspp_mobilenet_v3_large(weights="DEFAULT")

model.classifier.low_classifier = nn.Conv2d(40, 2, kernel_size=1)
model.classifier.high_classifier = nn.Conv2d(128, 2, kernel_size=1)

model.to(DEVICE)

# ================= TRAIN SETUP =================
optimizer = torch.optim.Adam(
    model.parameters(),
    lr=1e-4
)

criterion = nn.CrossEntropyLoss()

# ================= TRAIN LOOP =================
for epoch in range(EPOCHS):
    model.train()
    total_loss = 0

    for imgs, masks in loader:
        imgs = imgs.to(DEVICE)
        masks = masks.to(DEVICE)

        optimizer.zero_grad()

        outputs = model(imgs)["out"]

        loss = criterion(outputs, masks)

        loss.backward()
        optimizer.step()

        total_loss += loss.item()

    print(f"Epoch {epoch+1}/{EPOCHS} | Loss: {total_loss:.4f}")

# ================= SAVE MODEL =================
torch.save(
    model.state_dict(),
    MODEL_SAVE
)

print("land_model.pth saved successfully")