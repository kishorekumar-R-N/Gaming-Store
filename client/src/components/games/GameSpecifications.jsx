import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { gamesAPI } from '../../services/api';
import { Monitor, HardDrive, Cpu, MemoryStick, Gamepad2, Globe, AlertCircle } from 'lucide-react';

const GameSpecifications = ({ gameId, gameName }) => {
  const { data: requirementsData, isLoading, error } = useQuery({
    queryKey: ['game-requirements', gameId],
    queryFn: () => gamesAPI.getGameRequirements(gameId).then(res => res.data),
    enabled: !!gameId
  });

  // Parse requirements text into structured data
  const parseRequirements = (requirementsText) => {
    if (!requirementsText) return null;
    
    const sections = {};
    const lines = requirementsText.split('\n');
    let currentSection = null;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;
      
      // Check if it's a section header (Minimum, Recommended, etc.)
      if (trimmedLine.toLowerCase().includes('minimum') && !trimmedLine.includes(':')) {
        currentSection = 'minimum';
        sections[currentSection] = {};
        continue;
      } else if (trimmedLine.toLowerCase().includes('recommended') && !trimmedLine.includes(':')) {
        currentSection = 'recommended';
        sections[currentSection] = {};
        continue;
      }
      
      // Parse requirement lines (e.g., "OS: Windows 10")
      if (currentSection && trimmedLine.includes(':')) {
        const [key, ...valueParts] = trimmedLine.split(':');
        const value = valueParts.join(':').trim();
        
        if (key && value) {
          const cleanKey = key.trim().toLowerCase();
          sections[currentSection][cleanKey] = value;
        }
      }
    }
    
    return sections;
  };

  // Map requirement keys to display info
  const getRequirementDisplay = (key) => {
    const keyMappings = {
      'os': { label: 'Operating System', icon: Monitor },
      'operating system': { label: 'Operating System', icon: Monitor },
      'processor': { label: 'Processor', icon: Cpu },
      'cpu': { label: 'Processor', icon: Cpu },
      'memory': { label: 'Memory', icon: MemoryStick },
      'ram': { label: 'Memory', icon: MemoryStick },
      'graphics': { label: 'Graphics', icon: Gamepad2 },
      'gpu': { label: 'Graphics', icon: Gamepad2 },
      'video card': { label: 'Graphics', icon: Gamepad2 },
      'directx': { label: 'DirectX', icon: HardDrive },
      'storage': { label: 'Storage', icon: HardDrive },
      'hard disk space': { label: 'Storage', icon: HardDrive },
      'network': { label: 'Network', icon: Globe },
      'internet': { label: 'Network', icon: Globe },
      'additional notes': { label: 'Additional Notes', icon: AlertCircle }
    };

    return keyMappings[key.toLowerCase()] || { 
      label: key.charAt(0).toUpperCase() + key.slice(1), 
      icon: AlertCircle 
    };
  };

  const RequirementItem = ({ reqKey, value }) => {
    const { label, icon: Icon } = getRequirementDisplay(reqKey);
    
    return (
      <div className="flex items-start space-x-3 py-2">
        <Icon className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <div className="font-medium text-gray-900">{label}</div>
          <div className="text-gray-600 text-sm">{value}</div>
        </div>
      </div>
    );
  };

  const RequirementsSection = ({ title, requirements, bgColor = "bg-gray-50" }) => (
    <div className={`${bgColor} p-6 rounded-lg`}>
      <h4 className="text-lg font-semibold mb-4 text-center">{title}</h4>
      <div className="space-y-1">
        {Object.entries(requirements).map(([key, value]) => (
          <RequirementItem key={key} reqKey={key} value={value} />
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Loading system requirements...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="text-center py-8">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-2" />
          <p className="text-red-600">Error loading system requirements</p>
        </div>
      </div>
    );
  }

  if (!requirementsData || !requirementsData.requirements || Object.keys(requirementsData.requirements).length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
          <Monitor className="h-6 w-6" />
          <span>System Requirements</span>
        </h2>
        <div className="text-center py-8">
          <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">No system requirements available for this game.</p>
          <p className="text-sm text-gray-500 mt-2">
            System requirements may be available on the game's official website.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
        <Monitor className="h-6 w-6" />
        <span>System Requirements</span>
      </h2>

      {/* Platform Tabs */}
      <div className="space-y-6">
        {Object.entries(requirementsData.requirements).map(([platformName, requirementText]) => {
          const parsedRequirements = parseRequirements(requirementText);
          
          return (
            <div key={platformName} className="border rounded-lg p-4">
              <h3 className="text-xl font-semibold mb-4 text-center bg-blue-100 py-2 rounded">
                {platformName}
              </h3>
              
              {parsedRequirements && Object.keys(parsedRequirements).length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {parsedRequirements.minimum && (
                    <RequirementsSection 
                      title="Minimum Requirements" 
                      requirements={parsedRequirements.minimum}
                      bgColor="bg-red-50"
                    />
                  )}
                  {parsedRequirements.recommended && (
                    <RequirementsSection 
                      title="Recommended Requirements" 
                      requirements={parsedRequirements.recommended}
                      bgColor="bg-green-50"
                    />
                  )}
                </div>
              ) : (
                // Fallback: display raw text if parsing fails
                <div className="bg-gray-50 p-4 rounded-lg">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                    {requirementText}
                  </pre>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Note about requirements */}
      <div className="mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircle className="h-5 w-5 text-yellow-400" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> System requirements are provided by the game developers and may vary based on game updates and additional content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameSpecifications;