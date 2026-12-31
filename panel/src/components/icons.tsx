import type { ComponentProps } from "react";
import { config, type IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDiscord } from "@fortawesome/free-brands-svg-icons";
import {
    faAnglesDown,
    faArrowDown,
    faArrowLeft,
    faArrowTrendUp,
    faArrowUp,
    faArrowUpRightFromSquare,
    faAsterisk,
    faBars,
    faBellSlash,
    faBolt,
    faBook,
    faBullhorn,
    faCalendar,
    faCalendarPlus,
    faChartBar,
    faChartLine,
    faChartPie,
    faCheck,
    faChevronDown,
    faChevronLeft,
    faChevronRight,
    faChevronUp,
    faCircle,
    faCircleCheck,
    faCircleChevronRight,
    faCircleExclamation,
    faCircleInfo,
    faCirclePlay,
    faCirclePlus,
    faCircleQuestion,
    faCircleXmark,
    faClipboardCheck,
    faClockRotateLeft,
    faCloudArrowDown,
    faCopy,
    faCube,
    faDeleteLeft,
    faDisplay,
    faDna,
    faDoorOpen,
    faDownload,
    faEnvelope,
    faEraser,
    faEye,
    faFileArrowDown,
    faFileLines,
    faFilePen,
    faFilterCircleXmark,
    faFloppyDisk,
    faFolderOpen,
    faFont,
    faGaugeHigh,
    faGavel,
    faGear,
    faGripVertical,
    faHourglassHalf,
    faIdBadge,
    faKey,
    faLink,
    faList,
    faListCheck,
    faMagnifyingGlass,
    faMemory,
    faMicrochip,
    faPalette,
    faPaperPlane,
    faPaste,
    faPen,
    faPencil,
    faPerson,
    faPlugCircleXmark,
    faPlus,
    faPowerOff,
    faRightFromBracket,
    faRightToBracket,
    faRobot,
    faRotateLeft,
    faScroll,
    faShapes,
    faShield,
    faShieldHalved,
    faSkull,
    faSliders,
    faSort,
    faSpinner,
    faSquareCaretRight,
    faStar,
    faStarHalfStroke,
    faStop,
    faStopwatch,
    faTableColumns,
    faTerminal,
    faTextWidth,
    faTrash,
    faTriangleExclamation,
    faUser,
    faUserPlus,
    faUsers,
    faWaveSquare,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";

//The styles are imported in globals.css, inside of a layer, so that utility classes can change the size
config.autoAddCss = false;

type IconProps = Omit<ComponentProps<typeof FontAwesomeIcon>, "icon">;
const make = (icon: IconDefinition) => (props: IconProps) => <FontAwesomeIcon icon={icon} {...props} />;

export const DiscordIcon = make(faDiscord);
export const ActivitySquareIcon = make(faWaveSquare);
export const AlertCircleIcon = make(faCircleExclamation);
export const AlertOctagonIcon = make(faTriangleExclamation);
export const AlertTriangleIcon = make(faTriangleExclamation);
export const AmpersandIcon = make(faLink);
export const ArrowDownIcon = make(faArrowDown);
export const ArrowLeft = make(faArrowLeft);
export const ArrowLeftIcon = make(faArrowLeft);
export const ArrowUpIcon = make(faArrowUp);
export const ArrowUpRight = make(faArrowUpRightFromSquare);
export const BarChartHorizontalIcon = make(faChartBar);
export const BellOffIcon = make(faBellSlash);
export const BookMarkedIcon = make(faBook);
export const BoxIcon = make(faCube);
export const CalendarIcon = make(faCalendar);
export const CalendarPlusIcon = make(faCalendarPlus);
export const CaseSensitiveIcon = make(faFont);
export const Check = make(faCheck);
export const CheckCircleIcon = make(faCircleCheck);
export const ChevronDown = make(faChevronDown);
export const ChevronDownIcon = make(faChevronDown);
export const ChevronLeft = make(faChevronLeft);
export const ChevronRight = make(faChevronRight);
export const ChevronRightCircle = make(faCircleChevronRight);
export const ChevronRightIcon = make(faChevronRight);
export const ChevronRightSquareIcon = make(faSquareCaretRight);
export const ChevronUp = make(faChevronUp);
export const ChevronUpIcon = make(faChevronUp);
export const ChevronsDownIcon = make(faAnglesDown);
export const ChevronsUpDownIcon = make(faSort);
export const Circle = make(faCircle);
export const ClipboardCheckIcon = make(faClipboardCheck);
export const ClipboardPasteIcon = make(faPaste);
export const CloudOffIcon = make(faPlugCircleXmark);
export const CommandIcon = make(faTerminal);
export const CopyIcon = make(faCopy);
export const CpuIcon = make(faMicrochip);
export const DeleteIcon = make(faDeleteLeft);
export const DnaIcon = make(faDna);
export const DoorOpenIcon = make(faDoorOpen);
export const DownloadCloudIcon = make(faCloudArrowDown);
export const DownloadIcon = make(faDownload);
export const EraserIcon = make(faEraser);
export const ExternalLinkIcon = make(faArrowUpRightFromSquare);
export const EyeIcon = make(faEye);
export const FiAlertOctagon = make(faTriangleExclamation);
export const FileDownIcon = make(faFileArrowDown);
export const FileEditIcon = make(faFilePen);
export const FileTextIcon = make(faFileLines);
export const FilterXIcon = make(faFilterCircleXmark);
export const FolderOpenIcon = make(faFolderOpen);
export const GaugeIcon = make(faGaugeHigh);
export const GavelIcon = make(faGavel);
export const GripVerticalIcon = make(faGripVertical);
export const HelpCircleIcon = make(faCircleQuestion);
export const HistoryIcon = make(faClockRotateLeft);
export const HourglassIcon = make(faHourglassHalf);
export const InfoIcon = make(faCircleInfo);
export const KeyRoundIcon = make(faKey);
export const LayoutDashboardIcon = make(faTableColumns);
export const LineChartIcon = make(faChartLine);
export const ListIcon = make(faList);
export const ListTodoIcon = make(faListCheck);
export const Loader2 = make(faSpinner);
export const Loader2Icon = make(faSpinner);
export const LogInIcon = make(faRightToBracket);
export const LogOutIcon = make(faRightFromBracket);
export const MailIcon = make(faEnvelope);
export const MegaphoneIcon = make(faBullhorn);
export const MemoryStickIcon = make(faMemory);
export const Menu = make(faBars);
export const Monitor = make(faDisplay);
export const OctagonXIcon = make(faCircleXmark);
export const PaletteIcon = make(faPalette);
export const PenLineIcon = make(faPen);
export const PencilIcon = make(faPencil);
export const PersonStanding = make(faPerson);
export const PersonStandingIcon = make(faPerson);
export const PieChartIcon = make(faChartPie);
export const PlayCircleIcon = make(faCirclePlay);
export const PlusCircleIcon = make(faCirclePlus);
export const PlusIcon = make(faPlus);
export const PowerIcon = make(faPowerOff);
export const PowerOffIcon = make(faPowerOff);
export const RegexIcon = make(faAsterisk);
export const RobotIcon = make(faRobot);
export const RotateCcw = make(faRotateLeft);
export const RotateCcwIcon = make(faRotateLeft);
export const Save = make(faFloppyDisk);
export const SaveIcon = make(faFloppyDisk);
export const ScrollIcon = make(faScroll);
export const SearchIcon = make(faMagnifyingGlass);
export const SendIcon = make(faPaperPlane);
export const Settings = make(faGear);
export const Settings2Icon = make(faSliders);
export const SettingsIcon = make(faGear);
export const ShapesIcon = make(faShapes);
export const ShieldAlertIcon = make(faShieldHalved);
export const ShieldCheckIcon = make(faShield);
export const SkullIcon = make(faSkull);
export const SlidersHorizontalIcon = make(faSliders);
export const SquareTerminalIcon = make(faTerminal);
export const StarIcon = make(faStar);
export const StarOffIcon = make(faStarHalfStroke);
export const StopIcon = make(faStop);
export const TimerIcon = make(faStopwatch);
export const TimerOffIcon = make(faStopwatch);
export const Trash2Icon = make(faTrash);
export const TrashIcon = make(faTrash);
export const TrendingUpIcon = make(faArrowTrendUp);
export const Undo2Icon = make(faRotateLeft);
export const UndoIcon = make(faRotateLeft);
export const UserIcon = make(faUser);
export const UserRoundPlusIcon = make(faUserPlus);
export const UserSquare2Icon = make(faIdBadge);
export const UsersIcon = make(faUsers);
export const WholeWordIcon = make(faTextWidth);
export const X = make(faXmark);
export const XCircleIcon = make(faCircleXmark);
export const XIcon = make(faXmark);
export const ZapIcon = make(faBolt);
