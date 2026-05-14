import os
import torch
import numpy as np
import torch.nn as nn
from PIL import Image
from torchvision import transforms
from torchvision.models import resnet18
from torch.utils.data import Dataset, DataLoader
import tifffile as tiff

# ================= CONFIG =================
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

DATASET_PATH = r"D:/FullStack/backend/python/Building/datasets/Pair building/AOI_3_Paris_Train/AOI_3_Paris_Train/RGB-PanSharpen"
MODEL_SAVE = r"D:/FullStack/backend/python/Building/models/building_model.pth"

IMG_SIZE = 224
BATCH_SIZE = 8
EPOCHS = 5

print("Using Device:", DEVICE)


# ================= DATASET =================
class BuildingDataset(Dataset):
    def __init__(self, root):
        self.root = root

        self.files = [
            f for f in os.listdir(root)
            if f.endswith(".tif")
        ]

        self.transform = transforms.Compose([
            transforms.Resize((IMG_SIZE, IMG_SIZE)),
            transforms.ToTensor()
        ])

        print(f"Loaded {len(self.files)} building images")

    def __len__(self):
        return len(self.files)

    def __getitem__(self, idx):
        file = self.files[idx]

        img = tiff.imread(
            os.path.join(self.root, file)
        )

        # Take RGB channels only
        img = img[:, :, :3]

        # Convert uint16 TIFF → uint8
        if img.dtype != np.uint8:
            img = ((img / img.max()) * 255).astype(np.uint8)

        img = Image.fromarray(img)

        img = self.transform(img)

        # TEMP LABEL
        label = torch.tensor(1, dtype=torch.long)

        return img, label


# ================= LOAD DATA =================
dataset = BuildingDataset(DATASET_PATH)

loader = DataLoader(
    dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    drop_last=True,
    num_workers=0
)


# ================= MODEL =================
model = resnet18(weights="DEFAULT")
model.fc = nn.Linear(model.fc.in_features, 2)
model.to(DEVICE)


# ================= TRAIN SETUP =================
optimizer = torch.optim.Adam(
    model.parameters(),
    lr=1e-4
)

criterion = nn.CrossEntropyLoss()


# ================= TRAIN =================
for epoch in range(EPOCHS):
    model.train()
    total_loss = 0

    for imgs, labels in loader:
        imgs = imgs.to(DEVICE)
        labels = labels.to(DEVICE)

        optimizer.zero_grad()

        outputs = model(imgs)

        loss = criterion(outputs, labels)

        loss.backward()
        optimizer.step()

        total_loss += loss.item()

    print(f"Epoch {epoch+1}/{EPOCHS} | Loss: {total_loss:.4f}")


# ================= SAVE =================
torch.save(
    model.state_dict(),
    MODEL_SAVE
)

print("building_model.pth trained successfully")