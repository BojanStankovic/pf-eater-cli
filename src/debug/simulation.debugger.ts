import { container } from '../di/container';
import { MapSolver } from '../interfaces/MapSolver';
import { getMapFiles } from '../utils/fileSystemUtils';

async function main() {
  const mapSolver = container.resolve<MapSolver>('IMapSolver');

  // Simulate a single map file
  // await mapSolver.simulate('valid_map_04.txt');
  // return;

  // Get all map files in the maps folder
  const mapFiles = getMapFiles();

  let counter = 0;
  for (const mapFile of mapFiles) {
    counter++;

    console.log('--------------------------------');
    console.log(`Map file: ${mapFile}`);
    console.log(`Starting simulation ${counter}...`);
    await mapSolver.simulateWithoutDisplay(mapFile);
    console.log(`Simulation ${counter} completed!`);
    console.log('Letters collected:', mapSolver.getResult().letters.join(''));
    console.log('Path taken:', mapSolver.getResult().path.join(''));
  }
}

main();
