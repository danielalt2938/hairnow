// Composite Shader
// Combines back overlay, tinted video, front overlay with occlusion

precision highp float;

varying vec2 vUv;

uniform sampler2D backOverlayTex;      // Back hair layer
uniform sampler2D videoTexTinted;      // Color-tinted video
uniform sampler2D frontOverlayTex;     // Front hair layer
uniform sampler2D faceOcclusionMaskTex; // Face mask for occlusion

// Overlay settings
uniform bool hasBackOverlay;
uniform bool hasFrontOverlay;
uniform float overlayOpacity;          // Strength/opacity of overlays (0-1)

// Style colorization
uniform bool colorizeOverlay;
uniform vec3 overlayTintColor;

// Soft light blend for overlay tinting
vec3 softLight(vec3 base, vec3 blend) {
    vec3 result;
    for (int i = 0; i < 3; i++) {
        float b = base[i];
        float bl = blend[i];

        if (bl < 0.5) {
            result[i] = 2.0 * b * bl + b * b * (1.0 - 2.0 * bl);
        } else {
            result[i] = 2.0 * b * (1.0 - bl) + sqrt(b) * (2.0 * bl - 1.0);
        }
    }
    return result;
}

void main() {
    vec4 video = texture2D(videoTexTinted, vUv);
    vec4 result = video;

    // Layer 1: Back overlay (behind video)
    if (hasBackOverlay) {
        vec4 backOverlay = texture2D(backOverlayTex, vUv);

        // Optional: colorize overlay
        if (colorizeOverlay && backOverlay.a > 0.0) {
            vec3 tinted = softLight(backOverlay.rgb, overlayTintColor);
            backOverlay.rgb = tinted;
        }

        // Alpha blend back overlay under video
        float backAlpha = backOverlay.a * overlayOpacity;
        result.rgb = mix(backOverlay.rgb, result.rgb, result.a);
        result.a = max(result.a, backAlpha);
    }

    // Layer 2: Video (already processed, just use it)
    // (result is already the video at this point)

    // Layer 3: Front overlay (in front of video, occluded by face)
    if (hasFrontOverlay) {
        vec4 frontOverlay = texture2D(frontOverlayTex, vUv);
        float faceOcclusion = texture2D(faceOcclusionMaskTex, vUv).r;

        // Optional: colorize overlay
        if (colorizeOverlay && frontOverlay.a > 0.0) {
            vec3 tinted = softLight(frontOverlay.rgb, overlayTintColor);
            frontOverlay.rgb = tinted;
        }

        // Apply occlusion: hide front overlay where face is (invert mask)
        float occludedAlpha = frontOverlay.a * (1.0 - faceOcclusion) * overlayOpacity;

        // Alpha blend front overlay over result
        result.rgb = mix(result.rgb, frontOverlay.rgb, occludedAlpha);
        result.a = max(result.a, occludedAlpha);
    }

    gl_FragColor = vec4(result.rgb, 1.0);
}
