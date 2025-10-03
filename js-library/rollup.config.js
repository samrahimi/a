import typescript from '@rollup/plugin-typescript';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { terser } from 'rollup-plugin-terser';

const production = !process.env.ROLLUP_WATCH;

export default [
  // UMD build for script tags
  {
    input: 'src/nanify.ts',
    output: {
      file: 'dist/nanify.js',
      format: 'umd',
      name: 'Nanify',
      sourcemap: true,
      exports: 'named',
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: true,
        declarationDir: './dist',
        rootDir: './src',
      }),
    ],
  },
  // ESM build for module imports
  {
    input: 'src/nanify.ts',
    output: {
      file: 'dist/nanify.esm.js',
      format: 'es',
      sourcemap: true,
      exports: 'named',
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false, // Only generate types once (in UMD build)
        rootDir: './src',
      }),
    ],
  },
  // Minified UMD build
  {
    input: 'src/nanify.ts',
    output: {
      file: 'dist/nanify.min.js',
      format: 'umd',
      name: 'Nanify',
      sourcemap: true,
      exports: 'named',
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false,
        rootDir: './src',
      }),
      terser({
        compress: {
          drop_console: production,
        },
        format: {
          comments: false,
        },
      }),
    ],
  },
];