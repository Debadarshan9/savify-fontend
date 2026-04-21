import { FormatEnum, ResolutionEnum } from "./enum";

export const getResolutionOptions = [
  { value: ResolutionEnum.p1080, viewValue: "1080p" },
  { value: ResolutionEnum.p720, viewValue: "720p" },
  { value: ResolutionEnum.p480, viewValue: "480p" },
  { value: ResolutionEnum.p360, viewValue: "360p" },
];

export const getFormatOptions = [
  { value: FormatEnum.mp4, viewValue: "mp4" },
  { value: FormatEnum.mkv, viewValue: "mkv" },
  { value: FormatEnum.webm, viewValue: "webm" },
  { value: FormatEnum.mp3, viewValue: "mp3" },
  { value: FormatEnum.m4a, viewValue: "m4a" },
  { value: FormatEnum.wav, viewValue: "wav" },
];
