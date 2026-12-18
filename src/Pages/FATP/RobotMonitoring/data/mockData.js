const factories = [
  { id: "a02", code: "A02", name: "Factory A02", description: "Assembly operations", sortOrder: 1 },
  { id: "b01", code: "B01", name: "Factory B01", description: "Precision manufacturing operations", sortOrder: 2 },
  { id: "bn3", code: "BN3", name: "BN3 Factory", description: "North campus assembly operations", sortOrder: 3 },
  { id: "b06", code: "B06", name: "Factory B06", description: "Automation and final assembly operations", sortOrder: 4 },
];

const lines = factories.flatMap((factory) =>
  Array.from({ length: 4 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      id: `${factory.id}-line-${number}`,
      factoryId: factory.id,
      code: `L${number}`,
      name: `${["Assembly", "Precision", "Packaging", "Inspection"][index]} ${number}`,
      sortOrder: index + 1,
    };
  })
);

const monitoringOrigin = "http://10.228.114.109:8787";
const modelNames = ["IRB 6700", "KR QUANTEC", "M-900iB", "IRB 4600", "GP180"];
let robotSequence = 0;

const robots = lines.flatMap((line) => {
  const factory = factories.find((item) => item.id === line.factoryId);
  return Array.from({ length: 12 }, (_, index) => {
    robotSequence += 1;
    const number = String(index + 1).padStart(3, "0");
    const id = `${line.id}-robot-${number}`;
    const enabled = robotSequence % 47 !== 0;
    const hasUrl = robotSequence % 13 !== 0;

    return {
      id,
      lineId: line.id,
      code: `${factory.code}-${line.code}-R${number}`,
      name: `Robot ${number}`,
      model: modelNames[(robotSequence - 1) % modelNames.length],
      description: `${line.name} robot asset`,
      viewUrl: hasUrl
        ? `${monitoringOrigin}/?robot=ROBOT_001&view=3d`
        : "",
      viewFullUrl: hasUrl
        ? `${monitoringOrigin}/?robot=ROBOT_001`
        : "",
      enabled,
      sortOrder: index + 1,
    };
  });
});

export { factories, lines, robots };
