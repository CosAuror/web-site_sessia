export type OrnamentShape = 'sphere' | 'star' | 'icicle';
export type OrnamentMaterial = 'glossy' | 'matte' | 'metallic';

export interface Wish {
  id: string;
  author: string;
  message: string;
  color: string;
  shape: OrnamentShape;
  material: OrnamentMaterial;
  position: [number, number, number];
  createdAt: string;
}
