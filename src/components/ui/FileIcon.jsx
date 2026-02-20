import { FileText, Image, FileSpreadsheet, Presentation, File } from 'lucide-react';
import { getFileIcon, getFileColor } from '../../utils/helpers';

export default function FileIcon({ fileType, fileName, size = 20, className = '' }) {
  const iconType = getFileIcon(fileType, fileName);
  const color = getFileColor(iconType);
  const icons = {
    pdf: FileText,
    image: Image,
    word: FileText,
    excel: FileSpreadsheet,
    powerpoint: Presentation,
    file: File,
  };
  const Icon = icons[iconType] || File;

  return (
    <div
      className={`flex items-center justify-center rounded-lg flex-shrink-0 ${className}`}
      style={{ backgroundColor: `${color}20`, width: size + 12, height: size + 12 }}
    >
      <Icon size={size} style={{ color }} />
    </div>
  );
}
