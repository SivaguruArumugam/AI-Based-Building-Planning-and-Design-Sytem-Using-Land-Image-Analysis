import os
import torch
from PIL import Image
from torch.utils.data import Dataset, DataLoader
from torchvision.models import resnet18
from torchvision import transforms
import torch.nn as nn

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

DATASET_PATH = r"D:/FullStack/backend/python/Building/datasets/cubacasa 5k/cubicasa5K/cubicasa5K/colorful"
MODEL_SAVE = r"D:/FullStack/backend/python/Building/models/floorplan_model.pth"


class FloorPlanDataset(Dataset):
    def __init__(self, root):
        self.paths = []

        for folder in os.listdir(root):
            fpath = os.path.join(root, folder)
            if os.path.isdir(fpath):
                for file in os.listdir(fpath):
                    if "F1_original" in file:
                        self.paths.append(os.path.join(fpath, file))

        self.transform = transforms.Compose([
            transforms.Resize((256, 256)),
            transforms.ToTensor()
        ])

    def __len__(self):
        return len(self.paths)

    def __getitem__(self, idx):
        img = Image.open(self.paths[idx]).convert("RGB")
        return self.transform(img), 1


dataset = FloorPlanDataset(DATASET_PATH)
loader = DataLoader(dataset, batch_size=8, shuffle=True)

model = resnet18(weights="DEFAULT")
model.fc = nn.Linear(model.fc.in_features, 2)
model.to(DEVICE)

optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)
criterion = nn.CrossEntropyLoss()

for epoch in range(5):
    for imgs, labels in loader:
        imgs, labels = imgs.to(DEVICE), labels.to(DEVICE)

        out = model(imgs)
        loss = criterion(out, labels)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

torch.save(model.state_dict(), MODEL_SAVE)
print("floorplan_model.pth saved")