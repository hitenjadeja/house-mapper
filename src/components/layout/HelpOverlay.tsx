import { useState } from 'react';

const sections = [
  {
    title: 'Getting Started',
    items: [
      'This app lets you draw 2D floor plans and view them in 3D.',
      'Start by drawing walls, then add doors and windows.',
      'Switch to 3D view to see your building come to life.',
    ],
  },
  {
    title: 'Drawing Walls',
    items: [
      'Click "Wall" in the toolbar (or press W)',
      'Click on the canvas to place the first point',
      'Click again to complete the wall segment',
      'Walls chain together - keep clicking for connected walls',
      'Press Escape to stop drawing',
      'Hold Shift while placing to constrain angles (45/90 deg)',
    ],
  },
  {
    title: 'Doors & Windows',
    items: [
      'Click "Door" (D) or "Window" (N) in the toolbar',
      'Move your cursor near a wall - a preview appears',
      'Click to place the door/window on the wall',
      'Select a placed door/window to edit in the Properties panel',
    ],
  },
  {
    title: 'Selection & Editing',
    items: [
      'Click "Select" (V) in the toolbar to enter select mode',
      'Click on any wall, door, window, or room to select it',
      'The Properties panel on the right shows editable properties',
      'Press Delete to remove the selected item',
      'Click empty space to deselect',
    ],
  },
  {
    title: 'Rooms',
    items: [
      'Rooms are auto-detected when walls form closed shapes',
      'Draw 4 walls forming a rectangle to see a room fill appear',
      'Select a room to rename it or change its color',
    ],
  },
  {
    title: 'Floors',
    items: [
      'Use the floor tabs below the toolbar to switch floors',
      'Click "+" to add a new floor level',
      'Each floor has its own walls, doors, and windows',
    ],
  },
  {
    title: '3D View',
    items: [
      'Click "3D" in the toolbar (or press 3) to see your building in 3D',
      'Left-click + drag to rotate the camera',
      'Right-click + drag or middle-click to pan',
      'Scroll to zoom in/out',
      'Click "2D" (or press 2) to return to floor plan editing',
    ],
  },
  {
    title: 'Lot / Terrain',
    items: [
      'Click "Lot" (L) in the toolbar to draw the property boundary',
      'Click to place corner points of the lot',
      'Click near the first point to close the lot shape',
      'The lot appears as green ground in 3D view',
    ],
  },
  {
    title: 'Roof',
    items: [
      'Open the "Roof" tab in the Properties panel on the right',
      'Choose a roof type: Flat, Gable, Hip, Shed, or Mansard',
      'Adjust pitch angle and overhang with the sliders',
      'The roof appears in 3D view on top of the building',
    ],
  },
  {
    title: 'Keyboard Shortcuts',
    items: [
      'V - Select tool',
      'W - Draw Wall',
      'D - Place Door',
      'N - Place Window',
      'L - Draw Lot',
      'M - Measure',
      '2 - 2D View',
      '3 - 3D View',
      'Delete - Remove selected',
      'Escape - Cancel / Deselect',
    ],
  },
  {
    title: 'Saving & Loading',
    items: [
      'Your work auto-saves to the browser every 2 seconds',
      'Open the "Project" tab in Properties panel for manual save/load',
      'Use "Export JSON" to download your project as a file',
      'Use "Import JSON" to load a previously saved project',
    ],
  },
];

export function HelpOverlay() {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 w-10 h-10 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors flex items-center justify-center text-lg font-bold"
        title="Help & Instructions"
      >
        ?
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setIsOpen(false)}>
      <div
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">House Mapper - How to Use</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            x
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-4 space-y-5">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-gray-700 mb-1.5">{section.title}</h3>
              <ul className="space-y-0.5 text-sm text-gray-600">
                {section.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-gray-400 shrink-0">-</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="px-6 py-3 border-t border-gray-200 text-center">
          <button
            onClick={() => setIsOpen(false)}
            className="px-4 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
