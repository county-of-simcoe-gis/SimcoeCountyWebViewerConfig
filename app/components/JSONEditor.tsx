// app/components/JSONEditor.tsx
import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useSession } from "next-auth/react";

interface JSONEditorProps {
  json: string;
  onUpdate: (updatedJson: string) => void;
}

const JSONEditor: React.FC<JSONEditorProps> = ({ json, onUpdate }) => {
  const { data: session } = useSession();
  const [jsonString, setJsonString] = useState(JSON.stringify(json, null, 2));
  const [isModified, setIsModified] = useState(false);
  const originalJsonString = JSON.stringify(json, null, 2);

  const hasEditAccess = (session?.user?.roles as string[])?.includes("admin") && (session?.user?.locations as string[])?.includes("COUNTY OF SIMCOE");

  useEffect(() => {
    const newJsonString = JSON.stringify(json, null, 2);
    setJsonString(newJsonString);
    setIsModified(false);
  }, [json]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setJsonString(event.target.value);
    setIsModified(true);
  };

  const handleUpdate = () => {
    try {
      const updatedJson = JSON.parse(jsonString);
      onUpdate(updatedJson);
      setIsModified(false);
    } catch (error) {
      const err = error as Error;
      toast.error(`Invalid JSON: ${err.message}`);
      console.error("Invalid JSON:", err);
    }
  };

  const minifyJson = () => {
    try {
      const updatedJson = JSON.parse(jsonString);
      setJsonString(JSON.stringify(updatedJson));
    } catch (error) {
      const err = error as Error;
      toast.error(`Invalid JSON: ${err.message}`);
      console.error("Invalid JSON:", err);
    }
  };

  const prettyPrintJson = () => {
    try {
      const updatedJson = JSON.parse(jsonString);
      setJsonString(JSON.stringify(updatedJson, null, 2));
    } catch (error) {
      const err = error as Error;
      toast.error(`Invalid JSON: ${err.message}`);
      console.error("Invalid JSON:", err);
    }
  };

  const handleReset = () => {
    setJsonString(originalJsonString);
    setIsModified(false);
  };

  return (
    <>
      <ToastContainer />
      <label htmlFor="json-editor" className="sr-only">
        JSON Editor
      </label>
      <textarea
        id="json-editor"
        value={jsonString}
        onChange={handleChange}
        rows={10}
        className={`w-full p-2 border border-gray-300 ${!hasEditAccess ? "bg-gray-100" : ""}`}
        placeholder="Enter your JSON here"
        readOnly={!hasEditAccess}
      />
      <div className="mt-2">
        {hasEditAccess && (
          <button onClick={handleUpdate} className={`mr-2 p-2 ${isModified ? "bg-yellow-500" : "bg-gray-300"} text-white`} disabled={!isModified}>
            Update
          </button>
        )}
        <button onClick={minifyJson} className={`mr-2 p-2 bg-blue-500 text-white`}>
          Minify JSON
        </button>
        <button onClick={prettyPrintJson} className={`mr-2 p-2 bg-green-500 text-white`}>
          Pretty Print JSON
        </button>
        <button onClick={handleReset} className={`mr-2 p-2 bg-red-500 text-white`}>
          Reset
        </button>
      </div>
      <ToastContainer />
    </>
  );
};

export default JSONEditor;
