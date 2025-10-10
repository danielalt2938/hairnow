# TensorFlow.js Models Setup

This guide helps you obtain and integrate ML models for HairNow.

## Required Models

### 1. Hair Segmentation Model

**Purpose**: Segments hair regions from video frames

**Recommended Models**:
- BiSeNet (Face Parsing)
- DeepLabV3+ (with hair class)
- Custom segmentation model

**Requirements**:
- Input: RGB image tensor [1, H, W, 3]
- Output: Segmentation map [1, H, W, num_classes] with hair class
- Format: TensorFlow.js Graph Model

### 2. Face Landmarks Model

**Purpose**: Detects facial landmarks for head tracking

**Recommended Models**:
- MediaPipe FaceMesh
- TFJS Face Landmarks Detection
- Custom facial keypoint detector

**Requirements**:
- Input: RGB image tensor [1, H, W, 3]
- Output: Landmarks array [num_points, 3] (x, y, z)
- Format: TensorFlow.js Graph Model

## Option 1: Use Pre-trained TFJS Models

### MediaPipe FaceMesh

Already in TFJS format:

```bash
# Install the package
npm install @mediapipe/face_mesh

# Or download directly
wget https://storage.googleapis.com/tfjs-models/savedmodel/facemesh/model.json
```

Update `src/components/CameraView.tsx`:

```typescript
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';

// In loadModels():
const model = await faceLandmarksDetection.load(
  faceLandmarksDetection.SupportedPackages.mediapipeFacemesh
);
```

### DeepLab for Segmentation

```bash
npm install @tensorflow-models/deeplab
```

Note: DeepLab may not have a dedicated hair class. You might need to retrain or use a different model.

## Option 2: Convert PyTorch/ONNX Models

If you have a PyTorch or ONNX model:

### Step 1: Convert to ONNX (if PyTorch)

```python
import torch
import torch.onnx

model = YourModel()
model.load_state_dict(torch.load('model.pth'))
model.eval()

dummy_input = torch.randn(1, 3, 512, 512)
torch.onnx.export(model, dummy_input, 'model.onnx')
```

### Step 2: Convert ONNX to TensorFlow

```bash
pip install onnx-tf
onnx-tf convert -i model.onnx -o model_tf
```

### Step 3: Convert TensorFlow to TFJS

```bash
pip install tensorflowjs

tensorflowjs_converter \
  --input_format=tf_saved_model \
  --output_format=tfjs_graph_model \
  model_tf \
  model_tfjs
```

### Step 4: Place in Project

```bash
mkdir -p assets/models/hair_segmentation
cp model_tfjs/* assets/models/hair_segmentation/
```

## Option 3: Use Hosted Models

Host models on a CDN and load via URL:

### Setup

1. Upload model files to cloud storage (AWS S3, Google Cloud Storage, etc.)
2. Make files publicly accessible
3. Note the model.json URL

### Update Code

In `src/components/CameraView.tsx`:

```typescript
const hairModelPath = 'https://your-cdn.com/models/hair_segmentation/model.json';
const landmarksModelPath = 'https://your-cdn.com/models/face_landmarks/model.json';
```

**Pros**:
- No need to bundle large files
- Easy to update models
- Smaller app size

**Cons**:
- Requires internet connection
- Initial load time
- Hosting costs

## Recommended Quick Setup

For fastest development, use hosted MediaPipe FaceMesh:

### 1. Install Package

```bash
npm install @tensorflow-models/face-landmarks-detection
```

### 2. Update `src/ml/faceLandmarks.ts`

```typescript
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';

export class FaceLandmarksModel {
  private model: any = null;

  async load(): Promise<boolean> {
    try {
      this.model = await faceLandmarksDetection.load(
        faceLandmarksDetection.SupportedPackages.mediapipeFacemesh,
        { maxFaces: 1 }
      );
      console.log('[FaceLandmarks] Model loaded');
      return true;
    } catch (error) {
      console.error('[FaceLandmarks] Load error:', error);
      return false;
    }
  }

  async detect(imageTensor: tf.Tensor3D): Promise<Landmark[] | null> {
    if (!this.model) return null;

    const predictions = await this.model.estimateFaces({
      input: imageTensor,
    });

    if (predictions.length === 0) return null;

    const keypoints = predictions[0].scaledMesh;
    return keypoints.map(([x, y, z]: number[]) => ({ x, y, z }));
  }
}
```

## Hair Segmentation Alternatives

Since hair segmentation models are less common, consider:

### Option A: Face Parsing Model

Use a face parsing model and extract the hair class:

- **CelebAMask-HQ**: 19-class face parsing (includes hair)
- **BiSeNet**: Real-time semantic segmentation

### Option B: Use BodyPix

TensorFlow.js BodyPix can segment people, though not specifically hair:

```bash
npm install @tensorflow-models/body-pix
```

```typescript
import * as bodyPix from '@tensorflow-models/body-pix';

const net = await bodyPix.load();
const segmentation = await net.segmentPerson(imageElement);
```

### Option C: Train Your Own

1. Collect dataset of images with hair masks
2. Train a U-Net or similar architecture
3. Convert to TFJS (see Option 2 above)

## Testing Models

After adding models, test loading:

```typescript
// In App.tsx or a test script
import { initializeTFJS } from './src/ml/tfInit';
import { getHairSegmentationModel } from './src/ml/hairSegmentation';
import { getFaceLandmarksModel } from './src/ml/faceLandmarks';

async function testModels() {
  await initializeTFJS();

  const hairModel = getHairSegmentationModel();
  const loaded = await hairModel.load('path/to/model.json');

  console.log('Hair model loaded:', loaded);
}
```

## Model Size Considerations

- **Hair Segmentation**: 5-50 MB typical
- **Face Landmarks**: 1-10 MB typical

For app size:
- Bundle models < 10 MB total
- Host larger models externally
- Use quantized models for mobile

## Performance Tips

1. **Use Smaller Input Sizes**: 256x256 or 512x512 instead of full resolution
2. **Quantize Models**: Reduce precision to int8 or float16
3. **Skip Frames**: Run inference every 2-3 frames
4. **Warm Up**: Pre-run inference on app start

## Need Help?

- TensorFlow.js Docs: https://www.tensorflow.org/js
- Model Conversion: https://github.com/tensorflow/tfjs/tree/master/tfjs-converter
- MediaPipe: https://google.github.io/mediapipe/

## Example Model Sources

- **Face Parsing**: https://github.com/zllrunning/face-parsing.PyTorch
- **FaceMesh**: https://github.com/tensorflow/tfjs-models/tree/master/face-landmarks-detection
- **BodyPix**: https://github.com/tensorflow/tfjs-models/tree/master/body-pix
- **DeepLab**: https://github.com/tensorflow/tfjs-models/tree/master/deeplab
