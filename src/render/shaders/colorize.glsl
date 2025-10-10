// Hair Colorization Shader
// Applies color tint to hair regions with ombre support

precision highp float;

varying vec2 vUv;

uniform sampler2D videoTex;       // Original video frame
uniform sampler2D hairMaskTex;    // Hair segmentation mask (0-1)

// Color settings
uniform vec3 tintColor;           // RGB color (0-1)
uniform float strength;           // Blend strength (0-1)

// Ombre settings
uniform bool isOmbre;
uniform vec3 rootColor;           // RGB color for roots
uniform vec3 tipColor;            // RGB color for tips
uniform vec2 ombreDirection;      // Direction vector (normalized)

// Feathering
uniform float featherPx;          // Edge feather in pixels
uniform vec2 resolution;          // Texture resolution

// Convert RGB to HSL
vec3 rgb2hsl(vec3 rgb) {
    float maxC = max(max(rgb.r, rgb.g), rgb.b);
    float minC = min(min(rgb.r, rgb.g), rgb.b);
    float delta = maxC - minC;

    float h = 0.0;
    float s = 0.0;
    float l = (maxC + minC) / 2.0;

    if (delta > 0.0001) {
        s = l < 0.5 ? delta / (maxC + minC) : delta / (2.0 - maxC - minC);

        if (rgb.r >= maxC) {
            h = (rgb.g - rgb.b) / delta + (rgb.g < rgb.b ? 6.0 : 0.0);
        } else if (rgb.g >= maxC) {
            h = (rgb.b - rgb.r) / delta + 2.0;
        } else {
            h = (rgb.r - rgb.g) / delta + 4.0;
        }
        h /= 6.0;
    }

    return vec3(h, s, l);
}

// Convert HSL to RGB
vec3 hsl2rgb(vec3 hsl) {
    float h = hsl.x;
    float s = hsl.y;
    float l = hsl.z;

    float c = (1.0 - abs(2.0 * l - 1.0)) * s;
    float x = c * (1.0 - abs(mod(h * 6.0, 2.0) - 1.0));
    float m = l - c / 2.0;

    vec3 rgb;
    if (h < 1.0/6.0) {
        rgb = vec3(c, x, 0.0);
    } else if (h < 2.0/6.0) {
        rgb = vec3(x, c, 0.0);
    } else if (h < 3.0/6.0) {
        rgb = vec3(0.0, c, x);
    } else if (h < 4.0/6.0) {
        rgb = vec3(0.0, x, c);
    } else if (h < 5.0/6.0) {
        rgb = vec3(x, 0.0, c);
    } else {
        rgb = vec3(c, 0.0, x);
    }

    return rgb + m;
}

// Soft light blend mode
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
    vec4 videoColor = texture2D(videoTex, vUv);
    float hairMask = texture2D(hairMaskTex, vUv).r;

    // Feather the mask edges
    vec2 texelSize = 1.0 / resolution;
    float featherRadius = featherPx * max(texelSize.x, texelSize.y);

    // Simple box blur for feathering
    float featheredMask = 0.0;
    int samples = 3;
    for (int x = -samples; x <= samples; x++) {
        for (int y = -samples; y <= samples; y++) {
            vec2 offset = vec2(float(x), float(y)) * texelSize * featherRadius;
            featheredMask += texture2D(hairMaskTex, vUv + offset).r;
        }
    }
    featheredMask /= float((samples * 2 + 1) * (samples * 2 + 1));

    // Determine tint color (solid or ombre)
    vec3 finalTint;
    if (isOmbre) {
        // Interpolate between root and tip based on UV.y (vertical gradient)
        // You can adjust this to follow ombreDirection if needed
        float ombreFactor = vUv.y; // 0 = top (roots), 1 = bottom (tips)
        finalTint = mix(rootColor, tipColor, ombreFactor);
    } else {
        finalTint = tintColor;
    }

    // Convert original to HSL
    vec3 hsl = rgb2hsl(videoColor.rgb);
    vec3 tintHsl = rgb2hsl(finalTint);

    // Replace hue and saturation, keep original luminance
    vec3 colorized = hsl2rgb(vec3(tintHsl.x, tintHsl.y, hsl.z));

    // Apply soft light blend
    vec3 blended = softLight(videoColor.rgb, colorized);

    // Mix based on strength and mask
    vec3 finalColor = mix(videoColor.rgb, blended, featheredMask * strength);

    gl_FragColor = vec4(finalColor, videoColor.a);
}
