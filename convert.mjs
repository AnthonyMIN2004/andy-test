import { readFileSync, writeFileSync } from 'fs';
import zlib from 'zlib';
import nbt from 'prismarine-nbt';

const buf = readFileSync('C:/mindcraft-0.1.4/starterhouse-1.schem');
const decompressed = zlib.gunzipSync(buf);
const { parsed } = await nbt.parse(decompressed);

const schem = parsed.value.Schematic.value;
const width = schem.Width.value;
const height = schem.Height.value;
const length = schem.Length.value;

// Build palette map (id -> block name)
const paletteRaw = schem.Blocks.value.Palette.value;
const palette = {};
for (const [name, val] of Object.entries(paletteRaw)) {
    palette[val.value] = name.replace('minecraft:', '').split('[')[0];
}

// Read block data
const data = schem.Blocks.value.Data.value;

let output = `export async function buildStarterHouse(bot) {\n`;
output += `    const pos = bot.entity.position;\n`;
output += `    const x = Math.floor(pos.x);\n`;
output += `    const y = Math.floor(pos.y);\n`;
output += `    const z = Math.floor(pos.z);\n`;
output += `    log(bot, 'Building starter house...');\n\n`;

let blockCount = 0;
for (let dy = 0; dy < height; dy++) {
    for (let dz = 0; dz < length; dz++) {
        for (let dx = 0; dx < width; dx++) {
            const index = dy * width * length + dz * width + dx;
            const blockId = data[index];
            const blockName = palette[blockId];
            if (blockName && blockName !== 'air') {
                output += `    await fillBlocks(bot, x+${dx}, y+${dy}, z+${dz}, x+${dx}, y+${dy}, z+${dz}, '${blockName}');\n`;
                blockCount++;
            }
        }
    }
}

output += `    log(bot, 'Starter house built! Placed ${blockCount} blocks.');\n`;
output += `    return true;\n`;
output += `}\n`;

writeFileSync('output.js', output);
console.log(`Done! ${blockCount} blocks converted. Check output.js`);