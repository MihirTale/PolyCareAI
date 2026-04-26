import traceback
from backend.agents import (
    lab_parser,
    organ_localization,
    differential,
    risk,
    clinical_guidance,
    provider_discovery,
    lab_discovery,
    communication,
)


def run_pipeline(raw_text: str = "", symptoms: str = "", labs_dict: dict = None) -> dict:
    results = {}
    agent_traces = []

    # 1. Lab Parser Agent
    try:
        lab_result = lab_parser.run(raw_text=raw_text, labs_dict=labs_dict)
        results["lab_parser"] = lab_result
        agent_traces.append({
            "agent_name": "Lab Parser Agent",
            "input_summary": f"Raw text ({len(raw_text)} chars)" if raw_text else f"Structured labs ({len(labs_dict or {})} values)",
            "output_summary": f"Extracted {len(lab_result.get('labs', []))} lab values",
            "reasoning": lab_result.get("raw_text_used", "")[:200],
            "confidence": lab_result.get("confidence", 0.0),
            "raw_output": lab_result,
        })
    except Exception as e:
        results["lab_parser"] = {"error": str(e), "labs": []}
        agent_traces.append({
            "agent_name": "Lab Parser Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    parsed_labs = results["lab_parser"].get("labs", [])

    # 2. Organ Localization Agent
    try:
        organ_result = organ_localization.run(labs=parsed_labs, symptoms=symptoms)
        results["organ_localization"] = organ_result
        agent_traces.append({
            "agent_name": "Organ Localization Agent",
            "input_summary": f"Labs ({len(parsed_labs)} values) + Symptoms",
            "output_summary": f"Primary: {organ_result.get('primary_system', 'Unknown')}",
            "reasoning": organ_result.get("reasoning", ""),
            "confidence": organ_result.get("confidence", 0.0),
            "raw_output": organ_result,
        })
    except Exception as e:
        results["organ_localization"] = {"error": str(e), "primary_system": "Unknown"}
        agent_traces.append({
            "agent_name": "Organ Localization Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    # 3. Differential Agent
    try:
        diff_result = differential.run(labs=parsed_labs, organ_system=results["organ_localization"])
        results["differential"] = diff_result
        conditions = diff_result.get("conditions", [])
        condition_names = [c.get("condition", "") for c in conditions[:3]]
        agent_traces.append({
            "agent_name": "Differential Agent",
            "input_summary": f"Localized to {results['organ_localization'].get('primary_system', 'Unknown')}",
            "output_summary": f"Top conditions: {', '.join(condition_names)}",
            "reasoning": diff_result.get("reasoning", ""),
            "confidence": diff_result.get("confidence", 0.0),
            "raw_output": diff_result,
        })
    except Exception as e:
        results["differential"] = {"error": str(e), "conditions": []}
        agent_traces.append({
            "agent_name": "Differential Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    # 4. Risk Agent
    try:
        risk_result = risk.run(labs=parsed_labs, differential=results["differential"])
        results["risk"] = risk_result
        agent_traces.append({
            "agent_name": "Risk Agent",
            "input_summary": "Labs + Differential",
            "output_summary": f"Urgency: {risk_result.get('urgency', 'unknown').upper()}",
            "reasoning": risk_result.get("reasoning", ""),
            "confidence": risk_result.get("confidence", 0.0),
            "raw_output": risk_result,
        })
    except Exception as e:
        results["risk"] = {"error": str(e), "urgency": "attention"}
        agent_traces.append({
            "agent_name": "Risk Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    # 5. Clinical Guidance Agent
    try:
        guidance_result = clinical_guidance.run(
            differential=results["differential"],
            risk=results["risk"],
        )
        results["clinical_guidance"] = guidance_result
        agent_traces.append({
            "agent_name": "Clinical Guidance Agent",
            "input_summary": "Differential + Risk assessment",
            "output_summary": f"{len(guidance_result.get('next_steps', []))} next steps identified",
            "reasoning": guidance_result.get("reasoning", ""),
            "confidence": guidance_result.get("confidence", 0.0),
            "raw_output": guidance_result,
        })
    except Exception as e:
        results["clinical_guidance"] = {"error": str(e), "next_steps": []}
        agent_traces.append({
            "agent_name": "Clinical Guidance Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    # 6. Provider Discovery Agent
    try:
        conditions_list = [c.get("condition", "") for c in results["differential"].get("conditions", [])]
        provider_result = provider_discovery.run(conditions=conditions_list)
        results["providers"] = provider_result
        agent_traces.append({
            "agent_name": "Provider Discovery Agent",
            "input_summary": f"Conditions: {', '.join(conditions_list[:2])}",
            "output_summary": f"Found {len(provider_result.get('providers', []))} providers",
            "reasoning": provider_result.get("reasoning", ""),
            "confidence": provider_result.get("confidence", 0.0),
            "raw_output": provider_result,
        })
    except Exception as e:
        results["providers"] = {"error": str(e), "providers": []}
        agent_traces.append({
            "agent_name": "Provider Discovery Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    # 7. Lab Discovery Agent
    try:
        recommended_tests = results["clinical_guidance"].get("next_steps", [])
        test_names = [s.get("description", "") for s in recommended_tests if s.get("category") == "Diagnostic"]
        if not test_names:
            test_names = [s.get("description", "") for s in recommended_tests[:3]]
        lab_disc_result = lab_discovery.run(required_tests=test_names)
        results["labs"] = lab_disc_result
        agent_traces.append({
            "agent_name": "Lab Discovery Agent",
            "input_summary": f"Tests: {', '.join(test_names[:2])}",
            "output_summary": f"Found {len(lab_disc_result.get('facilities', []))} facilities",
            "reasoning": lab_disc_result.get("reasoning", ""),
            "confidence": lab_disc_result.get("confidence", 0.0),
            "raw_output": lab_disc_result,
        })
    except Exception as e:
        results["labs"] = {"error": str(e), "facilities": []}
        agent_traces.append({
            "agent_name": "Lab Discovery Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    # 8. Communication Agent
    try:
        comm_result = communication.run(all_outputs=results)
        results["communication"] = comm_result
        agent_traces.append({
            "agent_name": "Communication Agent",
            "input_summary": "All agent outputs",
            "output_summary": "Generated resident message + attending summary",
            "reasoning": comm_result.get("reasoning", ""),
            "confidence": comm_result.get("confidence", 0.0),
            "raw_output": comm_result,
        })
    except Exception as e:
        results["communication"] = {"error": str(e)}
        agent_traces.append({
            "agent_name": "Communication Agent",
            "input_summary": "Error",
            "output_summary": str(e),
            "reasoning": traceback.format_exc(),
            "confidence": 0.0,
            "raw_output": {"error": str(e)},
        })

    results["agent_traces"] = agent_traces
    return results
