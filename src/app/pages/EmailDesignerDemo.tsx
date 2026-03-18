import { EmailTemplateDesigner } from '../components/EmailTemplateDesigner';

export function EmailDesignerDemo() {
  return (
    <div className="min-h-screen bg-[#e8f5f0] p-8">
      <div className="max-w-[1800px] mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Email Template Designer</h1>
          <p className="text-gray-600 mt-2">
            Create beautiful, professional approval emails with drag-and-drop blocks
          </p>
        </div>

        <EmailTemplateDesigner
          onSave={(template) => {
            console.log('Saved template:', template);
            alert(`Template "${template.name}" saved successfully!`);
          }}
        />
      </div>
    </div>
  );
}
