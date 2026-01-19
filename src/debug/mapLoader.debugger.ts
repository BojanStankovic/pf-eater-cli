import { container } from '../di/container';
import { MapGenerator } from '../interfaces/MapGenerator';

async function main() {
  const mapGenerator = container.resolve<MapGenerator>('IMapGenerator');

  try {
    const mapResult = await mapGenerator.generateMap('valid_map_01.txt');
    
    if (!mapResult.success) {
      console.error(mapResult.error);
      return;
    }

    const map = mapResult.value;

    console.log('Map generated successfully!');
    console.log('\n');
    console.log('Map dimensions:', map.height, 'rows');
    console.log('\n');

    if (map.height > 0) {
      for (let i = 0; i < map.height; i++) {
        console.log(`Row ${i} has ${map.cells[i].length} columns`);
      }
    }
    console.log('\n');
    console.log('Map display:');
    map.cells.forEach((row) => {
      console.log(row.map((cell) => cell.type).join(''));
    });
  } catch (error) {
    console.error(error);
  }
}

main();
