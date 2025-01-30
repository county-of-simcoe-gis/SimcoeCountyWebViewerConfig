import React, { useState, useEffect } from "react";

interface JSONViewerProps {
  json: string;
}

type JSONValue = string | number | boolean | null | JSONValue[] | { [key: string]: JSONValue };

const JSONViewer: React.FC<JSONViewerProps> = ({ json }) => {
  const [jsonData, setJsonData] = useState(json);

  useEffect(() => {
    setJsonData(json);
  }, [json]);

  const renderValue = (value: JSONValue, level: number = 0): JSX.Element => {
    const indentStyle = { marginLeft: `${level * 20}px` };

    if (Array.isArray(value)) {
      return (
        <ul className="config-list" style={indentStyle}>
          {value.map((item, index) => (
            <li key={index} className="config-list-item">
              {renderValue(item, level + 1)}
            </li>
          ))}
        </ul>
      );
    } else if (typeof value === "object" && value !== null) {
      return (
        <ul className="config-list" style={indentStyle}>
          {Object.entries(value).map(([key, val]) => (
            <li key={key} className="config-list-item">
              <strong>{key}:</strong> {renderValue(val, level + 1)}
            </li>
          ))}
        </ul>
      );
    } else {
      return <span style={indentStyle}>{JSON.stringify(value)}</span>;
    }
  };

  return (
    <div className="p-4 bg-base-200">
      <h1 className="text-2xl font-bold mb-4">Configuration Details</h1>

      <ul className="config-list mt-4">
        {Object.entries(jsonData).map(([key, value]) => (
          <li key={key} className="config-list-item mb-2">
            <strong className="font-medium">{key}:</strong> {renderValue(value)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default JSONViewer;
