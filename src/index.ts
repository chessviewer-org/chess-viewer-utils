export {
  parseFEN,
  validateFEN,
  getFENValidationError,
  validateFENDetailed,
  createEmptyBoard,
  boardToFEN,
  isBoardEmpty,
  pieceToName,
  describeBoardPosition,
  FENParseError,
  MAX_FEN_LENGTH,
  type PieceSymbol,
  type BoardMatrix,
  type ValidationResult,
} from './fen/notation.ts';

export {
  parseFENRecord,
  buildFENRecord,
  toggleActiveColor,
  fenPlacementField,
  normalizeFEN,
  type FENRecord,
  type ActiveColor,
} from './fen/record.ts';

export {
  cloneBoard,
  getPieceAt,
  setPieceAt,
  removePieceAt,
  movePiece,
  flipBoard,
  listPieces,
  countPieces,
  materialBalance,
  findKing,
  hasBothKings,
  type SquareRef,
  type PiecePlacement,
} from './board/operations.ts';

export { generateDiagram, type DiagramOptions } from './diagram/svg.ts';

export {
  isSquarePattern,
  hatchLineWidth,
  hatchSegments,
  hatchBoardPath,
  hatchPatternSVG,
  boardOutlineWidth,
  pieceHaloRadius,
  pieceHaloFilterSVG,
  pieceHaloStyleSVG,
  SQUARE_PATTERNS,
  HATCH_DIVISIONS,
  HATCH_LINE_RATIO,
  PIECE_HALO_RATIO,
  BOARD_OUTLINE_RATIO,
  type SquarePattern,
  type HatchSegment,
} from './diagram/pattern.ts';

export {
  renderHighlightsSVG,
  renderArrowsSVG,
  renderCheckIndicatorSVG,
  sanitizeAnnotations,
  isValidHighlight,
  isValidArrow,
  type SquareHighlight,
  type Arrow,
  type CheckIndicator,
  type BoardAnnotations,
} from './diagram/annotations.ts';

export { PIECES, getPieceSVG } from './diagram/pieces.ts';

export {
  hexToRgb,
  rgbToHex,
  relativeLuminance,
  contrastRatio,
  bestTextColor,
} from './diagram/colors.ts';

export {
  isValidHexColor,
  sanitizeHexColor,
} from './core/validation.ts';

export {
  DEFAULT_LIGHT_SQUARE,
  DEFAULT_DARK_SQUARE,
  STARTING_FEN,
  EMPTY_FEN,
  BOARD_THEMES,
  type BoardTheme,
} from './core/constants.ts';

export {
  getCoordinateParams,
  getSquareBounds,
  isLightSquare,
  getDisplayCoordinates,
  squareToIndices,
  indicesToSquare,
  type CoordinateParams,
  type SquareBounds,
} from './core/coordinates.ts';

export { changeDPI } from './image/dpi.ts';

export {
  QUALITY_PRESETS,
  getQualityPreset,
  type QualityPreset,
} from './image/presets.ts';

export {
  pointToSquare,
  squareToPoint,
  applyDragMove,
  applyDragRemove,
  applyPaletteDrop,
  resolveClick,
  type BoardPoint,
  type HitTestOptions,
  type DragMoveResult,
  type ClickResolution,
} from './board/interaction.ts';

export {
  getBoardTheme,
  listThemeIds,
  themeContrast,
  themeCoordinateColor,
} from './diagram/themes.ts';

export {
  readImageDimensions,
  physicalSize,
  type ImageDimensions,
} from './image/dimensions.ts';
